import { Queue } from 'bullmq';
import { redis } from '../src/lib/redis.js';

/**
 * Queue definitions for asynchronous, decoupled background processing.
 */
const connection = {
  host: process.env.REDIS_HOST || 'localhost',
  port: parseInt(process.env.REDIS_PORT || '6379', 10),
  password: process.env.REDIS_PASSWORD || undefined,
};

export const QUEUE_NAMES = {
  WEBHOOKS: 'social-webhook-events',
  MESSAGES: 'social-message-dispatch',
  NOTIFICATIONS: 'in-app-notifications',
};

export const webhookQueue = new Queue(QUEUE_NAMES.WEBHOOKS, { connection });
export const messageQueue = new Queue(QUEUE_NAMES.MESSAGES, { connection });
export const notificationQueue = new Queue(QUEUE_NAMES.NOTIFICATIONS, { connection });
