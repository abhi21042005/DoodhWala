# Neon PostgreSQL and Vercel Deployment

This guide configures DoodhWala to use Neon PostgreSQL with Vercel. It keeps
runtime queries on Neon’s pooled connection and uses the direct connection for
Prisma migrations. It does not assume that the tracked `prisma/dev.db` file is
the source of production data.

## 1. Create the Neon database

1. Create a Neon project in a region close to the Vercel deployment.
2. In Neon’s connection details, copy both connection strings for the same
   database and role:
   - The pooled connection (its host includes `-pooler`) becomes
     `DATABASE_URL`.
   - The direct, unpooled connection becomes `DIRECT_URL`.
3. Keep TLS enabled with `sslmode=require`. Do not commit either connection
   string or put real credentials in `.env.example`.

Set these variables in the local `.env.local` for development and in Vercel for
the deployment environments that need the database:

```dotenv
DATABASE_URL="postgresql://USER:PASSWORD@YOUR-POOLER-HOST/DBNAME?sslmode=require"
DIRECT_URL="postgresql://USER:PASSWORD@YOUR-DIRECT-HOST/DBNAME?sslmode=require"
JWT_SECRET="a-unique-random-secret"
```

Generate a JWT secret locally with:

```bash
node -e "console.log(require('node:crypto').randomBytes(48).toString('base64url'))"
```

Keep generated values private. Set `NEXT_PUBLIC_APP_URL` to the local URL for
development and to the production domain in Vercel. Other public application
settings can follow `.env.example`.

## 2. Apply schema migrations safely

Review the checked-in Prisma migration files before applying them. Against the
target Neon database, run:

```bash
npx prisma generate
npx prisma migrate deploy
```

`migrate deploy` applies committed migrations without resetting existing rows.
The migration command must use `DIRECT_URL`; application requests use the
pooled `DATABASE_URL`. Never run `prisma migrate reset`, `prisma db push`, or
`prisma db seed` against a production database. Do not run `migrate dev` in a
production deployment.

Before the first production migration, take a Neon backup/branch and review the
SQL for destructive changes. Prefer additive, backward-compatible migrations.
Use an expand-and-contract rollout if a schema change requires replacing a
column or relationship, and only remove old fields after the deployed code no
longer reads them.

## 3. Copy existing SQLite records, if they are authoritative

First determine which database contains the records that must be retained.
`prisma/dev.db` is a tracked development/demo database and must not be assumed
to contain production customer data.

For a real SQLite-to-Neon copy:

1. Make a separate, verified backup of the authoritative SQLite database.
2. Schedule a short write freeze or otherwise take a transactionally
   consistent snapshot so records do not change during the copy.
3. Export and import every model, preserving primary keys, timestamps, unique
   values, and foreign-key relationships. Import parent records before their
   children, inside a transaction where practical. Review conversions for
   SQLite/PostgreSQL differences such as booleans, dates, and numeric values.
4. Compare row counts for every table and check foreign-key consistency,
   unique constraints, customer access, subscriptions, balances, and orders
   before directing production traffic to Neon.
5. Keep the source backup unchanged until the application has passed the
   production smoke checks and the new database has been confirmed persistent.

No database reset or overwrite is part of this procedure. A copy/import script
should be reviewed and run once against the intended source and destination;
do not use the regular app seed script as a data migration.

The repository importer requires Node.js 22.13 or newer. It refuses to copy user accounts by default. Review source accounts in a trusted environment before passing `--allow-user-accounts`.

Run a read-only source check first:

```bash
node scripts/migrate-sqlite-to-postgres.cjs --source prisma/dev.db --dry-run
```

After reviewing the report, set `DATABASE_URL` and `DIRECT_URL` in the shell or
secret manager and run the copy:

```bash
node scripts/migrate-sqlite-to-postgres.cjs --source prisma/dev.db --execute
```

The utility does not load `.env.local` itself, and it never prints connection
strings. Only pass `--allow-user-accounts` after reviewing the source accounts.

## 4. Configure Vercel and deploy

1. In the existing Vercel project, open **Settings → Environment Variables**.
2. Add `DATABASE_URL`, `DIRECT_URL`, and a new `JWT_SECRET` for **Production**.
   Add corresponding values for **Preview** if preview deployments should
   access a database. Prefer a separate Neon branch/database for Preview.
3. Set `NEXT_PUBLIC_APP_URL` to the existing production domain. Keep the
   current Vercel project and domain attached to the GitHub repository.
4. Push the reviewed code and migration files to the connected GitHub branch.
   Vercel will build and create a deployment through its GitHub integration.
5. Apply migrations with `npx prisma migrate deploy` using the production
   `DIRECT_URL` before sending customer traffic to code that requires the new
   schema. If migration is part of the deployment pipeline, make it an explicit
   gated step and verify it completed before promotion.
6. Check the Vercel build and runtime logs, then verify login, product reads,
   order creation, subscription changes, and persistence across separate
   requests. Confirm the data is visible in the intended Neon database.

Do not put production URLs into GitHub Actions logs or repository files. A code
rollback does not automatically roll back a database migration; restore from
the Neon backup/branch or apply a reviewed forward migration if recovery is
needed.

## 5. Local development

Copy `.env.example` to `.env.local`, fill in the Neon connection strings (or
use a separate disposable PostgreSQL database), then run:

```bash
npm install
npx prisma generate
npx prisma migrate deploy
npm run dev
```

Use a separate development database or Neon branch. Never point development,
tests, or seed commands at production unless a task specifically requires a
read-only production check.
