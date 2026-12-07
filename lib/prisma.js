import { PrismaClient } from '@prisma/client';

// Preview deployments may not receive production database credentials. Allow
// those builds to compile without connecting to the production database; any
// database request still requires DATABASE_URL at runtime. Keep production
// deployments fail-fast so they never fall back to local or ephemeral storage.
if (process.env.VERCEL && process.env.VERCEL_ENV !== 'preview' && !process.env.DATABASE_URL) {
  throw new Error('DATABASE_URL must be configured for the Vercel deployment.');
}

// avoid creating multiple prisma clients in dev (hot reload)
const globalForPrisma = globalThis;

const prisma = globalForPrisma.prisma ?? new PrismaClient();

if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = prisma;
}

export default prisma;
