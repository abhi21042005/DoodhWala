'use strict';

/*
 * Safe, repeatable import of the app's SQLite records into the configured
 * PostgreSQL schema. This tool never deletes or updates destination rows.
 * Existing matching primary keys are accepted only when every field matches.
 *
 * Usage (Node 22.5+):
 *   node scripts/migrate-sqlite-to-postgres.cjs --source prisma/dev.db --dry-run
 *   node scripts/migrate-sqlite-to-postgres.cjs --source prisma/dev.db --execute
 *
 * DATABASE_URL is the app's pooled PostgreSQL URL. DIRECT_URL is the direct
 * PostgreSQL URL used by Prisma schema migrations and this one-off transfer.
 * This script connects only to DIRECT_URL, after the explicit --execute flag.
 * Set them in the shell/secret manager; never paste them into source control.
 * It does not load .env files or print connection strings.
 */

const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const { DatabaseSync } = require('node:sqlite');

const BATCH_SIZE = 100;
const IGNORED_SQLITE_TABLES = new Set(['_prisma_migrations']);

function parseArgs(argv) {
  const options = { source: path.resolve(process.cwd(), 'prisma/dev.db'), mode: null, allowUserAccounts: false };
  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    if (arg === '--help' || arg === '-h') options.help = true;
    else if (arg === '--dry-run') options.mode = 'dry-run';
    else if (arg === '--execute') options.mode = 'execute';
    else if (arg === '--allow-user-accounts') options.allowUserAccounts = true;
    else if (arg === '--source') {
      const value = argv[index + 1];
      if (!value || value.startsWith('--')) throw new Error('--source requires a SQLite file path.');
      options.source = path.resolve(process.cwd(), value);
      index += 1;
    } else {
      throw new Error(`Unknown argument: ${arg}`);
    }
  }
  if (!options.help && !options.mode) {
    throw new Error('Choose --dry-run or --execute explicitly.');
  }
  return options;
}

function printHelp() {
  console.log(`SQLite to PostgreSQL record import

Usage:
  node scripts/migrate-sqlite-to-postgres.cjs --source prisma/dev.db --dry-run
  node scripts/migrate-sqlite-to-postgres.cjs --source prisma/dev.db --execute
  node scripts/migrate-sqlite-to-postgres.cjs --source prisma/dev.db --execute --allow-user-accounts

Environment:
  DATABASE_URL  Pooled PostgreSQL URL used by the application (not used here).
  DIRECT_URL    Direct PostgreSQL URL used by Prisma migrations and this tool.

The source opens read-only. --dry-run reads and validates the SQLite source but
does not connect to PostgreSQL. --execute requires DIRECT_URL and inserts rows
in dependency order without deleting or updating existing destination rows.
The tool refuses to copy the user records unless
--allow-user-accounts is explicitly supplied after manually reviewing the source accounts.`);
}

function countUserAccounts(sourceDb) {
  const usersTable = sourceDb.prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name = 'User'").get();
  if (!usersTable) return 0;
  return sourceDb.prepare('SELECT COUNT(*) AS count FROM "User"').get().count;
}

function quoteIdentifier(identifier) {
  return `"${String(identifier).replaceAll('"', '""')}"`;
}

function scalarFields(model) {
  return model.fields.filter((field) => field.kind === 'scalar');
}

function dbFieldName(field) {
  return field.dbName || field.name;
}

function modelTableName(model) {
  return model.dbName || model.name;
}

function primaryKeyField(model) {
  const fields = model.primaryKey?.fields || model.fields.filter((field) => field.isId).map((field) => field.name);
  if (fields.length !== 1) {
    throw new Error(`Model ${model.name} must have exactly one primary-key field for safe import.`);
  }
  const field = model.fields.find((candidate) => candidate.name === fields[0]);
  if (!field || field.kind !== 'scalar') throw new Error(`Model ${model.name} has an unsupported primary key.`);
  return field;
}

function normalizeDate(value, modelName, fieldName) {
  if (value instanceof Date) {
    if (!Number.isFinite(value.getTime())) throw new Error(`Invalid date in ${modelName}.${fieldName}.`);
    return value;
  }
  if ((typeof value === 'number' && Number.isSafeInteger(value)) || (typeof value === 'bigint' && value >= BigInt(Number.MIN_SAFE_INTEGER) && value <= BigInt(Number.MAX_SAFE_INTEGER))) {
    const date = new Date(Number(value));
    if (Number.isFinite(date.getTime())) return date;
    throw new Error(`Invalid millisecond timestamp in ${modelName}.${fieldName}.`);
  }
  if (typeof value !== 'string') throw new Error(`Unexpected date value in ${modelName}.${fieldName}.`);
  const normalized = value.includes('T') ? value : value.replace(' ', 'T');
  const withZone = /(?:Z|[+-]\d{2}:?\d{2})$/i.test(normalized) ? normalized : `${normalized}Z`;
  const date = new Date(withZone);
  if (!Number.isFinite(date.getTime())) throw new Error(`Invalid date in ${modelName}.${fieldName}.`);
  return date;
}

function normalizeValue(value, field, modelName) {
  if (value === null || value === undefined) return null;
  switch (field.type) {
    case 'String':
    case 'Enum':
      return String(value);
    case 'Boolean': {
      if (typeof value === 'boolean') return value;
      if (value === 0 || value === '0') return false;
      if (value === 1 || value === '1') return true;
      if (typeof value === 'string' && value.toLowerCase() === 'false') return false;
      if (typeof value === 'string' && value.toLowerCase() === 'true') return true;
      throw new Error(`Unexpected boolean value in ${modelName}.${field.name}.`);
    }
    case 'Int': {
      const number = Number(value);
      if (!Number.isSafeInteger(number)) throw new Error(`Unexpected integer value in ${modelName}.${field.name}.`);
      return number;
    }
    case 'Float': {
      const number = Number(value);
      if (!Number.isFinite(number)) throw new Error(`Unexpected numeric value in ${modelName}.${field.name}.`);
      return number;
    }
    case 'DateTime':
      return normalizeDate(value, modelName, field.name);
    case 'Bytes':
      return Buffer.from(value);
    default:
      throw new Error(`Unsupported scalar type ${field.type} at ${modelName}.${field.name}.`);
  }
}

function serializeValue(value, field) {
  if (value === null) return null;
  if (field.type === 'DateTime') return value.toISOString();
  if (field.type === 'Bytes') return Buffer.from(value).toString('base64');
  return value;
}

function constantDefault(field, modelName) {
  const value = field.default;
  if (value === undefined || value === null) return { found: false };
  if (typeof value === 'object') {
    throw new Error(`Source is missing ${modelName}.${field.name}, which has a generated default that cannot be preserved safely.`);
  }
  return { found: true, value: normalizeValue(value, field, modelName) };
}

function canonicalRow(row, fields) {
  return JSON.stringify(fields.map((field) => serializeValue(row[field.name], field)));
}

function differingFields(source, target, fields) {
  return fields.filter((field) => serializeValue(source[field.name], field) !== serializeValue(target[field.name], field)).map((field) => field.name);
}

function createHasher() {
  const hash = crypto.createHash('sha256');
  let rowCount = 0;
  return {
    add(row, fields) {
      hash.update(canonicalRow(row, fields));
      hash.update('\n');
      rowCount += 1;
    },
    finish() {
      return { rowCount, checksum: hash.digest('hex') };
    },
  };
}

function sourceModelInfo(sourceDb, model) {
  const tableName = modelTableName(model);
  const tableInfo = sourceDb.prepare(`PRAGMA table_info(${quoteIdentifier(tableName)})`).all();
  if (!tableInfo.length) throw new Error(`SQLite source is missing the ${tableName} table.`);
  const sourceColumns = new Set(tableInfo.map((column) => column.name));
  const fields = scalarFields(model);

  for (const field of fields) {
    const columnName = dbFieldName(field);
    if (sourceColumns.has(columnName)) continue;
    if (field.isRequired) {
      const fallback = constantDefault(field, model.name);
      if (!fallback.found) throw new Error(`SQLite source is missing required column ${tableName}.${columnName}.`);
    }
  }

  const modeledColumns = new Set(fields.map(dbFieldName));
  const unknownColumns = [...sourceColumns].filter((column) => !modeledColumns.has(column));
  if (unknownColumns.length) {
    throw new Error(`SQLite table ${tableName} has columns absent from the current Prisma model: ${unknownColumns.join(', ')}. Resolve these before importing.`);
  }

  const primary = primaryKeyField(model);
  const primaryColumn = dbFieldName(primary);
  if (!sourceColumns.has(primaryColumn)) throw new Error(`SQLite source is missing primary key ${tableName}.${primaryColumn}.`);

  const selectedColumns = fields.filter((field) => sourceColumns.has(dbFieldName(field)));
  const sql = `SELECT ${selectedColumns.map((field) => quoteIdentifier(dbFieldName(field))).join(', ')} FROM ${quoteIdentifier(tableName)} ORDER BY ${quoteIdentifier(primaryColumn)}`;
  return { tableName, fields, sourceColumns, selectedColumns, primary, primaryColumn, sql };
}

function normalizedSourceRow(raw, info, modelName) {
  const result = {};
  for (const field of info.fields) {
    const columnName = dbFieldName(field);
    if (info.sourceColumns.has(columnName)) {
      result[field.name] = normalizeValue(raw[columnName], field, modelName);
    } else if (!field.isRequired) {
      result[field.name] = null;
    } else {
      const fallback = constantDefault(field, modelName);
      if (!fallback.found) throw new Error(`Cannot provide missing value for ${modelName}.${field.name}.`);
      result[field.name] = fallback.value;
    }
  }
  return result;
}

function openSource(sourcePath) {
  if (!fs.existsSync(sourcePath)) throw new Error(`SQLite source file not found: ${sourcePath}`);
  const db = new DatabaseSync(sourcePath, { readOnly: true });
  db.exec('PRAGMA query_only = ON; PRAGMA foreign_keys = ON;');
  return db;
}

function validateSourceTables(sourceDb, models) {
  const actual = sourceDb.prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%'").all().map((row) => row.name);
  const expected = new Set(models.map(modelTableName));
  const unmodeled = actual.filter((name) => !expected.has(name) && !IGNORED_SQLITE_TABLES.has(name));
  if (unmodeled.length) {
    throw new Error(`SQLite source has unmodeled tables that would not be imported: ${unmodeled.join(', ')}.`);
  }
  return actual.filter((name) => IGNORED_SQLITE_TABLES.has(name));
}

function* readSourceBatches(sourceDb, model, info, batchSize = BATCH_SIZE) {
  let batch = [];
  const statement = sourceDb.prepare(info.sql);
  for (const raw of statement.iterate()) {
    batch.push(normalizedSourceRow(raw, info, model.name));
    if (batch.length >= batchSize) {
      yield batch;
      batch = [];
    }
  }
  if (batch.length) yield batch;
}

function calculateSourceSummary(sourceDb, models, infos) {
  const summaries = new Map();
  for (const model of models) {
    const info = infos.get(model.name);
    const hasher = createHasher();
    for (const batch of readSourceBatches(sourceDb, model, info)) {
      for (const row of batch) hasher.add(row, info.fields);
    }
    summaries.set(model.name, hasher.finish());
  }
  return summaries;
}

function orderedModels(models) {
  const priority = [
    'MilkProduct', 'User', 'WaterOption', 'DairyProductOption', 'ServiceArea', 'VivaDemoRecord',
    'MilkBatch', 'Subscription', 'PlanDay', 'Pause', 'Delivery', 'WalletTransaction',
    'WaterOrder', 'DairyProductOrder', 'DeliveryAssignment', 'Notification', 'SupportTicket', 'BottleReturn',
  ];
  const byName = new Map(models.map((model) => [model.name, model]));
  const missing = priority.filter((name) => !byName.has(name));
  const extra = models.map((model) => model.name).filter((name) => !priority.includes(name));
  if (missing.length || extra.length) {
    throw new Error(`Migration model list differs from the reviewed order. Missing: ${missing.join(', ') || 'none'}; extra: ${extra.join(', ') || 'none'}.`);
  }
  return priority.map((name) => byName.get(name));
}

async function validateTargetSchema(client, models) {
  const rows = await client.$queryRawUnsafe(
    'SELECT table_name, column_name FROM information_schema.columns WHERE table_schema = current_schema()'
  );
  const found = new Map();
  for (const row of rows) {
    if (!found.has(row.table_name)) found.set(row.table_name, new Set());
    found.get(row.table_name).add(row.column_name);
  }
  for (const model of models) {
    const tableName = modelTableName(model);
    const columns = found.get(tableName);
    if (!columns) throw new Error(`PostgreSQL target is missing table ${tableName}; apply Prisma migrations before importing.`);
    const missing = scalarFields(model).map(dbFieldName).filter((column) => !columns.has(column));
    if (missing.length) throw new Error(`PostgreSQL target table ${tableName} is missing columns: ${missing.join(', ')}.`);
  }
}

function insertSql(model, fields, rows) {
  const tableName = quoteIdentifier(modelTableName(model));
  const columns = fields.map((field) => quoteIdentifier(dbFieldName(field))).join(', ');
  let parameter = 1;
  const valueGroups = rows.map((row) => {
    const placeholders = fields.map(() => `$${parameter++}`);
    return `(${placeholders.join(', ')})`;
  });
  const primary = primaryKeyField(model);
  return `INSERT INTO ${tableName} (${columns}) VALUES ${valueGroups.join(', ')} ON CONFLICT (${quoteIdentifier(dbFieldName(primary))}) DO NOTHING`;
}

function batchLookupSql(model, info, ids) {
  const placeholders = ids.map((_, index) => `$${index + 1}`).join(', ');
  const columns = info.fields.map((field) => quoteIdentifier(dbFieldName(field))).join(', ');
  return `SELECT ${columns} FROM ${quoteIdentifier(modelTableName(model))} WHERE ${quoteIdentifier(dbFieldName(info.primary))} IN (${placeholders})`;
}

function normalizedTargetRow(raw, info, modelName) {
  const target = {};
  for (const field of info.fields) target[field.name] = normalizeValue(raw[dbFieldName(field)], field, modelName);
  return target;
}

async function lookupTargetBatch(client, model, info, batch) {
  const primaryName = info.primary.name;
  const sourceById = new Map(batch.map((row) => [row[primaryName], row]));
  const ids = [...sourceById.keys()];
  const result = await client.$queryRawUnsafe(
    batchLookupSql(model, info, ids),
    ...ids
  );
  return new Map(result.map((row) => [row[primaryName], row]));
}

async function verifyBatch(client, model, info, batch) {
  const primaryName = info.primary.name;
  const ids = batch.map((row) => row[primaryName]);
  const sourceById = new Map(batch.map((row) => [row[primaryName], row]));
  const targetById = await lookupTargetBatch(client, model, info, batch);
  if (targetById.size !== batch.length) {
    throw new Error(`Primary-key verification failed for ${model.name}: expected ${batch.length} matching rows, found ${targetById.size}.`);
  }
  const sourceHash = createHasher();
  const targetHash = createHasher();
  for (const id of ids) {
    const source = sourceById.get(id);
    const targetRaw = targetById.get(id);
    if (!targetRaw) throw new Error(`Primary-key verification failed for ${model.name}.`);
    const target = normalizedTargetRow(targetRaw, info, model.name);
    sourceHash.add(source, info.fields);
    targetHash.add(target, info.fields);
  }
  const source = sourceHash.finish();
  const target = targetHash.finish();
  if (source.checksum !== target.checksum) {
    const mismatches = ids.flatMap((id) => differingFields(sourceById.get(id), normalizedTargetRow(targetById.get(id), info, model.name), info.fields));
    const mismatchDetails = [...new Set(mismatches)].map((name) => {
      const field = info.fields.find((candidate) => candidate.name === name);
      if (field?.type === 'DateTime') {
        const id = ids.find((candidate) => {
          const sourceValue = sourceById.get(candidate)[name];
          const targetValue = normalizedTargetRow(targetById.get(candidate), info, model.name)[name];
          return serializeValue(sourceValue, field) !== serializeValue(targetValue, field);
        });
        const sourceValue = id === undefined ? null : sourceById.get(id)?.[name];
        const targetValue = id === undefined ? null : normalizedTargetRow(targetById.get(id), info, model.name)[name];
        if (sourceValue instanceof Date && targetValue instanceof Date) return `${name} (${targetValue.getTime() - sourceValue.getTime()} ms)`;
        return `${name} (null mismatch)`;
      }
      return name;
    });
    throw new Error(`Existing PostgreSQL rows conflict with SQLite source data in ${model.name} (${mismatchDetails.join(', ') || 'checksum mismatch'}); no conflicting rows were overwritten.`);
  }
  return { rowCount: source.rowCount, checksum: target.checksum };
}

async function preflightTarget(client, sourceDb, models, infos, summaries) {
  return client.$transaction(async (tx) => {
    await tx.$executeRawUnsafe("SET LOCAL TIME ZONE 'UTC'");
    console.log('PostgreSQL preflight (read-only; no destination rows have been changed):');
    for (const model of models) {
      const info = infos.get(model.name);
      const sourceSummary = summaries.get(model.name);
      const counts = await tx.$queryRawUnsafe(`SELECT COUNT(*) AS count FROM ${quoteIdentifier(modelTableName(model))}`);
      const targetCount = Number(counts[0].count);
      let matchingKeys = 0;
      const sourceHasher = createHasher();
      const targetHasher = createHasher();

      for (const batch of readSourceBatches(sourceDb, model, info)) {
        const targetById = await lookupTargetBatch(tx, model, info, batch);
        for (const row of batch) {
          const targetRaw = targetById.get(row[info.primary.name]);
          if (!targetRaw) continue;
          const target = normalizedTargetRow(targetRaw, info, model.name);
          if (canonicalRow(row, info.fields) !== canonicalRow(target, info.fields)) {
            throw new Error(`Preflight found a conflicting primary key in ${model.name}; existing PostgreSQL rows were left untouched.`);
          }
          sourceHasher.add(row, info.fields);
          targetHasher.add(target, info.fields);
          matchingKeys += 1;
        }
      }

      const sourceMatches = sourceHasher.finish();
      const targetMatches = targetHasher.finish();
      if (sourceMatches.rowCount !== targetMatches.rowCount || sourceMatches.checksum !== targetMatches.checksum) {
        throw new Error(`Preflight verification failed for existing ${model.name} rows; no data has been imported.`);
      }
      const toInsert = sourceSummary.rowCount - matchingKeys;
      console.log(`${model.name}: source ${sourceSummary.rowCount}; target before ${targetCount}; exact existing matches ${matchingKeys}; rows to add ${toInsert}.`);
    }
    const checkedRelations = await verifyForeignKeys(tx, models);
    console.log(`Preflight foreign-key integrity passed (${checkedRelations} relations checked).`);
  }, { maxWait: 15000, timeout: 300000 });
}

async function verifyForeignKeys(client, models) {
  let relationCount = 0;
  for (const model of models) {
    for (const relation of model.fields.filter((field) => field.kind === 'object' && field.relationFromFields?.length)) {
      const targetModel = models.find((candidate) => candidate.name === relation.type);
      if (!targetModel) throw new Error(`Cannot resolve relation ${model.name}.${relation.name}.`);
      const sourceFields = relation.relationFromFields.map((name) => model.fields.find((field) => field.name === name));
      const targetFields = relation.relationToFields.map((name) => targetModel.fields.find((field) => field.name === name));
      if (sourceFields.some((field) => !field) || targetFields.some((field) => !field) || sourceFields.length !== targetFields.length) {
        throw new Error(`Cannot validate relation ${model.name}.${relation.name}.`);
      }
      const join = sourceFields.map((field, index) => `child.${quoteIdentifier(dbFieldName(field))} = parent.${quoteIdentifier(dbFieldName(targetFields[index]))}`).join(' AND ');
      const nonNull = sourceFields.map((field) => `child.${quoteIdentifier(dbFieldName(field))} IS NOT NULL`).join(' AND ');
      const rows = await client.$queryRawUnsafe(
        `SELECT COUNT(*) AS count FROM ${quoteIdentifier(modelTableName(model))} child LEFT JOIN ${quoteIdentifier(modelTableName(targetModel))} parent ON ${join} WHERE ${nonNull} AND parent.${quoteIdentifier(dbFieldName(targetFields[0]))} IS NULL`
      );
      const count = Number(rows[0].count);
      relationCount += 1;
      if (count) throw new Error(`PostgreSQL foreign-key integrity check failed for ${model.name}.${relation.name}: ${count} orphaned rows.`);
    }
  }
  return relationCount;
}

async function importRows(client, sourceDb, models, infos, summaries) {
  return client.$transaction(async (tx) => {
    await tx.$executeRawUnsafe("SET LOCAL TIME ZONE 'UTC'");
    const result = new Map();
    for (const model of models) {
      const info = infos.get(model.name);
      const sourceSummary = summaries.get(model.name);
      const hasher = createHasher();
      let verifiedCount = 0;
      for (const batch of readSourceBatches(sourceDb, model, info)) {
        const values = [];
        for (const row of batch) for (const field of info.fields) values.push(row[field.name]);
        const sql = insertSql(model, info.fields, batch);
        await tx.$executeRawUnsafe(sql, ...values);
        const verified = await verifyBatch(tx, model, info, batch);
        for (const row of batch) hasher.add(row, info.fields);
        verifiedCount += verified.rowCount;
      }
      const importedSummary = hasher.finish();
      if (verifiedCount !== sourceSummary.rowCount || importedSummary.rowCount !== sourceSummary.rowCount || importedSummary.checksum !== sourceSummary.checksum) {
        throw new Error(`Count or source-checksum verification failed for ${model.name}; the transaction will be rolled back.`);
      }
      result.set(model.name, { source: sourceSummary.rowCount, verified: verifiedCount, checksum: importedSummary.checksum });
    }
    const checkedRelations = await verifyForeignKeys(tx, models);
    return { result, checkedRelations };
  }, { maxWait: 15000, timeout: 300000 });
}

async function main() {
  const options = parseArgs(process.argv.slice(2));
  if (options.help) return printHelp();

  const { Prisma, PrismaClient } = require('@prisma/client');
  const models = orderedModels(Prisma.dmmf.datamodel.models);
  const sourceDb = openSource(options.source);
  let client;
  try {
    const ignoredTables = validateSourceTables(sourceDb, models);
    const infos = new Map(models.map((model) => [model.name, sourceModelInfo(sourceDb, model)]));
    const sourceForeignKeyErrors = sourceDb.prepare('PRAGMA foreign_key_check').all();
    if (sourceForeignKeyErrors.length) {
      throw new Error(`SQLite source has ${sourceForeignKeyErrors.length} foreign-key integrity violation(s); resolve before importing.`);
    }
    const summaries = calculateSourceSummary(sourceDb, models, infos);
    const userAccountCount = countUserAccounts(sourceDb);
    console.log(`Read-only source validation passed for ${options.source}.`);
    if (userAccountCount) {
      console.log(`Source contains ${userAccountCount} user account(s). Review them manually before importing.`);
    }
    if (ignoredTables.length) console.log(`Prisma migration metadata tables were not imported: ${ignoredTables.join(', ')}.`);
    for (const model of models) {
      const summary = summaries.get(model.name);
      console.log(`${model.name}: ${summary.rowCount} source rows; SHA-256 ${summary.checksum}`);
    }

    if (options.mode === 'dry-run') {
      console.log('Dry run complete. No PostgreSQL connection was opened and no data was written.');
      return;
    }
    if (userAccountCount && !options.allowUserAccounts) {
      throw new Error(`Refusing to import ${userAccountCount} user account(s) without explicit review. Review the source and pass --allow-user-accounts only if those accounts should exist in the destination.`);
    }

    const directUrl = process.env.DIRECT_URL;
    if (!directUrl) throw new Error('DIRECT_URL is required for --execute. Set it to the Neon direct PostgreSQL URL; the value is never displayed.');
    if (!/^postgres(?:ql)?:\/\//i.test(directUrl)) throw new Error('DIRECT_URL must use the postgres:// or postgresql:// scheme.');
    if (!process.env.DATABASE_URL) throw new Error('DATABASE_URL is required for the application runtime. Set its pooled PostgreSQL URL; the value is never displayed.');
    if (!/^postgres(?:ql)?:\/\//i.test(process.env.DATABASE_URL)) throw new Error('DATABASE_URL must use the postgres:// or postgresql:// scheme.');
    if (new URL(directUrl).hostname.includes('-pooler')) {
      throw new Error('DIRECT_URL should use Neon’s direct, non-pooler connection. Use the pooled URL only for DATABASE_URL.');
    }

    client = new PrismaClient({ datasources: { db: { url: directUrl } } });
    await validateTargetSchema(client, models);
    await preflightTarget(client, sourceDb, models, infos, summaries);
    const { result, checkedRelations } = await importRows(client, sourceDb, models, infos, summaries);
    console.log('Import committed. Source records were inserted where absent; existing matching rows were left untouched.');
    for (const model of models) {
      const summary = result.get(model.name);
      console.log(`${model.name}: source ${summary.source}, verified ${summary.verified}; SHA-256 ${summary.checksum}`);
    }
    console.log(`PostgreSQL foreign-key integrity passed (${checkedRelations} relations checked).`);
  } finally {
    sourceDb.close();
    if (client) await client.$disconnect();
  }
}

main().catch((error) => {
  const message = error && typeof error.message === 'string' ? error.message : 'Unknown migration error.';
  const safeMessage = message.replace(/postgres(?:ql)?:\/\/[^\s]+/gi, '[redacted PostgreSQL URL]');
  console.error(`Migration stopped safely: ${safeMessage}`);
  process.exitCode = 1;
});
