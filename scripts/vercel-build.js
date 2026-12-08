import { spawnSync } from 'node:child_process';

const onProductionVercel = process.env.VERCEL === '1' && process.env.VERCEL_ENV === 'production';
const runner = process.platform === 'win32' ? 'npx.cmd' : 'npx';

function run(args) {
  const result = spawnSync(runner, args, {
    stdio: 'inherit',
    shell: process.platform === 'win32',
  });

  if (result.error) {
    console.error(`Could not run ${args.join(' ')}: ${result.error.message}`);
    process.exit(1);
  }

  if (result.status !== 0) process.exit(result.status ?? 1);
}

if (onProductionVercel) run(['prisma', 'migrate', 'deploy']);
run(['prisma', 'generate']);
run(['next', 'build', '--webpack']);

