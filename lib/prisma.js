import { PrismaClient } from '@prisma/client';

// Production requests must always use the persistent Neon database. Do not
// silently fall back to a local or /tmp database on serverless runtimes.
if (process.env.VERCEL && !process.env.DATABASE_URL) {
  throw new Error('DATABASE_URL must be configured for the Vercel deployment.');
}

// avoid creating multiple prisma clients in dev (hot reload)
const globalForPrisma = globalThis;

const prisma = globalForPrisma.prisma ?? new PrismaClient();

if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = prisma;
}

export default prisma;
