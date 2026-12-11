/**
 * Embedded Background Worker Entrypoint for Unified Business Social Hub
 * Polls the SQLite-backed job queue with zero external services (no Redis / no Docker).
 */
import {
  QUEUE_NAMES,
  claimNextJob,
  completeJob,
  failJob,
} from './queues.js';

const POLL_INTERVAL_MS = parseInt(process.env.WORKER_POLL_INTERVAL_MS || '500', 10);
let isShuttingDown = false;

async function processQueueOnce(queueName, handler) {
  const job = await claimNextJob(queueName);
  if (!job) return false;

  try {
    const payload = JSON.parse(job.payloadJson);
    await handler(job, payload);
    await completeJob(job.id);
    console.log(`[Worker:${queueName}] Completed job ${job.jobKey}`);
  } catch (err) {
    await failJob(job, err);
    console.error(`[Worker:${queueName}] Failed job ${job.jobKey}:`, err.message);
  }

  return true;
}

async function handleWebhookJob(job, payload) {
  console.log(`[Worker:Webhook] Processing ${job.jobKey} for platform=${payload.platform || 'unknown'}`);
}

async function handleOutboundMessageJob(job, payload) {
  console.log(`[Worker:Outbound] Dispatching ${job.jobKey} for platform=${payload.platform || 'unknown'}`);
}

async function runLoop() {
  console.log('[Worker] Starting embedded SQLite background workers (zero external services)...');

  while (!isShuttingDown) {
    const didWebhook = await processQueueOnce(QUEUE_NAMES.WEBHOOKS, handleWebhookJob);
    const didOutbound = await processQueueOnce(QUEUE_NAMES.MESSAGES, handleOutboundMessageJob);

    if (!didWebhook && !didOutbound) {
      await new Promise((resolve) => setTimeout(resolve, POLL_INTERVAL_MS));
    }
  }

  console.log('[Worker] Shutdown complete.');
}

function requestShutdown(signal) {
  console.log(`[Worker] ${signal} received. Stopping worker loop gracefully...`);
  isShuttingDown = true;
}

process.on('SIGTERM', () => requestShutdown('SIGTERM'));
process.on('SIGINT', () => requestShutdown('SIGINT'));

runLoop().catch((err) => {
  console.error('[Worker] Fatal worker error:', err);
  process.exit(1);
});
