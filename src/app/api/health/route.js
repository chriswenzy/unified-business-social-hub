import { successResponse, errorResponse } from '@/lib/api-response';
import { db } from '@/lib/db';
import { redis } from '@/lib/redis';

export const dynamic = 'force-dynamic';

export async function GET() {
  const health = {
    status: 'healthy',
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV,
    services: {
      app: 'online',
      database: 'unknown',
      redis: 'unknown',
    },
  };

  let hasError = false;

  // Test Database Connection
  try {
    // Run simple query through Prisma
    await db.$queryRaw`SELECT 1 as ping`;
    health.services.database = 'connected';
  } catch (err) {
    health.services.database = `disconnected (${err.message})`;
    health.status = 'degraded';
    hasError = true;
  }

  // Test Redis Connection
  try {
    if (redis.status === 'ready' || redis.status === 'connecting') {
      const ping = await redis.ping();
      health.services.redis = ping === 'PONG' ? 'connected' : 'degraded';
    } else {
      health.services.redis = `idle (${redis.status})`;
    }
  } catch (err) {
    health.services.redis = `disconnected (${err.message})`;
    health.status = 'degraded';
  }

  return successResponse(health, 'System health report generated', hasError ? 200 : 200);
}

