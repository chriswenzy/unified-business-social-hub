import { PrismaClient } from '@prisma/client';

/**
 * Global PrismaClient singleton for Next.js in development to prevent connection exhaustion.
 * In production, a single instance is maintained per Node.js process.
 */
const globalForPrisma = global;

export const db =
  globalForPrisma.prisma ||
  new PrismaClient({
    log:
      process.env.NODE_ENV === 'development'
        ? ['warn', 'error']
        : ['error'],
  });

if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = db;
}

export default db;

