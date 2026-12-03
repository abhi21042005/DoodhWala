'use strict';

const { spawnSync } = require('node:child_process');
const path = require('node:path');

// The Vercel demo runtime copies prisma/dev.db into /tmp. Keep that bundled
// SQLite file in sync with schema.prisma during the build, without connecting
// to or changing any configured production database.
if (!process.env.VERCEL) {
  process.exit(0);
}

const prismaCli = require.resolve('prisma/build/index.js');
const schemaPath = path.join(process.cwd(), 'prisma', 'schema.prisma');
const result = spawnSync(
  process.execPath,
  [prismaCli, 'db', 'push', '--schema', schemaPath, '--skip-generate'],
  {
    cwd: process.cwd(),
    env: { ...process.env, DATABASE_URL: 'file:./dev.db' },
    stdio: 'inherit',
  }
);

if (result.error) {
  console.error('Could not prepare the bundled Vercel SQLite database:', result.error.message);
  process.exit(1);
}

process.exit(result.status ?? 1);
