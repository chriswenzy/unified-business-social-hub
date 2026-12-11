import { successResponse } from '@/lib/api-response';
import { db } from '@/lib/db';
import { eventLog } from '@/lib/event-log';
import { getQueueMetrics } from '@/lib/job-queue';

export const dynamic = 'force-dynamic';

export async function GET() {
  const health = {
    status: 'healthy',
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV,
    mode: 'offline-embedded',
    services: {
      app: 'online',
      sqlite: 'unknown',
      eventLog: 'unknown',
      jobQueue: null,
    },
  };

  try {
    await db.$queryRaw`SELECT 1 as ping`;
    health.services.sqlite = 'connected';
    health.services.jobQueue = await getQueueMetrics();
  } catch (err) {
    health.services.sqlite = `unavailable (${err.message})`;
    health.status = 'degraded';
  }

  try {
    health.services.eventLog = eventLog.stats();
  } catch (err) {
    health.services.eventLog = `unavailable (${err.message})`;
    health.status = 'degraded';
  }

  return successResponse(health, 'System health report generated', 200);
}
