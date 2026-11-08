/**
 * Background Worker Entrypoint for Unified Business Social Hub
 * Runs as a dedicated Node.js process alongside Next.js.
 */
import { Worker } from 'bullmq';

const connection = {
  host: process.env.REDIS_HOST || 'localhost',
  port: parseInt(process.env.REDIS_PORT || '6379', 10),
  password: process.env.REDIS_PASSWORD || undefined,
};

console.log('[Worker] Starting background worker processes...');

// Webhook Event Processor
export const webhookWorker = new Worker(
  'social-webhook-events',
  async (job) => {
    console.log(`[Worker:Webhook] Processing job ${job.id} for platform: ${job.data?.platform}`);
    return { status: 'processed', timestamp: new Date().toISOString() };
  },
  {
    connection,
    concurrency: 5,
  }
);

webhookWorker.on('completed', (job) => {
  console.log(`[Worker:Webhook] Job ${job.id} completed successfully.`);
});

webhookWorker.on('failed', (job, err) => {
  console.error(`[Worker:Webhook] Job ${job?.id} failed with error:`, err.message);
});

// Outgoing Message Dispatcher
export const messageWorker = new Worker(
  'social-message-dispatch',
  async (job) => {
    console.log(`[Worker:Message] Sending message job ${job.id}`);
    return { status: 'sent', timestamp: new Date().toISOString() };
  },
  {
    connection,
    concurrency: 5,
  }
);

messageWorker.on('completed', (job) => {
  console.log(`[Worker:Message] Job ${job.id} dispatched successfully.`);
});

messageWorker.on('failed', (job, err) => {
  console.error(`[Worker:Message] Job ${job?.id} failed with error:`, err.message);
});

process.on('SIGTERM', async () => {
  console.log('[Worker] SIGTERM received. Closing workers gracefully...');
  await Promise.all([webhookWorker.close(), messageWorker.close()]);
  process.exit(0);
});

console.log('[Worker] Background workers ready and listening for jobs.');
