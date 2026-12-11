import {
  enqueueJob,
  claimNextJob,
  completeJob,
  failJob,
  replayDeadLetters,
  getQueueMetrics,
} from '../src/lib/job-queue.js';

/**
 * Embedded SQLite-backed queue definitions for asynchronous offline processing.
 */
export const QUEUE_NAMES = {
  WEBHOOKS: 'webhook-ingest',
  MESSAGES: 'outbound-dispatch',
  NOTIFICATIONS: 'notification-dispatch',
};

export function enqueueWebhookJob(jobKey, payload, meta = {}) {
  return enqueueJob({
    queueName: QUEUE_NAMES.WEBHOOKS,
    jobKey,
    platform: meta.platform || payload?.platform || null,
    accountKey: meta.accountKey || payload?.accountKey || null,
    payload,
    maxAttempts: meta.maxAttempts || 5,
    runAt: meta.runAt || new Date(),
  });
}

export function enqueueOutboundMessageJob(jobKey, payload, meta = {}) {
  return enqueueJob({
    queueName: QUEUE_NAMES.MESSAGES,
    jobKey,
    platform: meta.platform || payload?.platform || null,
    accountKey: meta.accountKey || payload?.accountKey || null,
    payload,
    maxAttempts: meta.maxAttempts || 5,
    runAt: meta.runAt || new Date(),
  });
}

export { claimNextJob, completeJob, failJob, replayDeadLetters, getQueueMetrics };
