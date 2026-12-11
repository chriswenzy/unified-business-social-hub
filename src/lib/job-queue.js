import { db } from './db.js';

/**
 * Embedded SQLite-backed Job Queue with idempotent enqueue, exponential backoff retries,
 * per-account isolation metadata, and a replayable Dead-Letter Queue (DLQ).
 * Requires zero external services (no Redis, no Docker).
 */
export const JOB_STATUS = {
  PENDING: 'PENDING',
  PROCESSING: 'PROCESSING',
  COMPLETED: 'COMPLETED',
  FAILED: 'FAILED',
  DEAD_LETTER: 'DEAD_LETTER',
};

export async function enqueueJob({
  queueName,
  jobKey,
  platform = null,
  accountKey = null,
  payload = {},
  maxAttempts = 5,
  runAt = new Date(),
}) {
  if (!queueName || !jobKey) {
    throw new Error('queueName and jobKey are required to enqueue a job.');
  }

  const existing = await db.jobQueueItem.findUnique({ where: { jobKey } });
  if (existing) {
    return { enqueued: false, duplicate: true, job: existing };
  }

  const job = await db.jobQueueItem.create({
    data: {
      queueName,
      jobKey,
      platform,
      accountKey,
      status: JOB_STATUS.PENDING,
      maxAttempts,
      runAt,
      payloadJson: JSON.stringify(payload),
    },
  });

  return { enqueued: true, duplicate: false, job };
}

export async function claimNextJob(queueName, now = new Date()) {
  const candidate = await db.jobQueueItem.findFirst({
    where: {
      queueName,
      status: { in: [JOB_STATUS.PENDING, JOB_STATUS.FAILED] },
      runAt: { lte: now },
    },
    orderBy: [{ runAt: 'asc' }, { createdAt: 'asc' }],
  });

  if (!candidate) return null;

  const updated = await db.jobQueueItem.updateMany({
    where: {
      id: candidate.id,
      status: candidate.status,
    },
    data: {
      status: JOB_STATUS.PROCESSING,
      attempts: candidate.attempts + 1,
      lockedAt: now,
    },
  });

  if (updated.count === 0) return null;

  return db.jobQueueItem.findUnique({ where: { id: candidate.id } });
}

export async function completeJob(jobId, now = new Date()) {
  return db.jobQueueItem.update({
    where: { id: jobId },
    data: {
      status: JOB_STATUS.COMPLETED,
      completedAt: now,
      lastError: null,
    },
  });
}

export async function failJob(job, error, { baseBackoffMs = 250, now = new Date() } = {}) {
  const errorMessage = error instanceof Error ? error.message : String(error);
  const exhausted = job.attempts >= job.maxAttempts;

  if (exhausted) {
    return db.jobQueueItem.update({
      where: { id: job.id },
      data: {
        status: JOB_STATUS.DEAD_LETTER,
        lastError: errorMessage,
      },
    });
  }

  const backoffMs = baseBackoffMs * Math.pow(2, Math.max(0, job.attempts - 1));
  const nextRunAt = new Date(now.getTime() + backoffMs);

  return db.jobQueueItem.update({
    where: { id: job.id },
    data: {
      status: JOB_STATUS.FAILED,
      runAt: nextRunAt,
      lastError: errorMessage,
    },
  });
}

export async function replayDeadLetters(queueName, now = new Date()) {
  const result = await db.jobQueueItem.updateMany({
    where: {
      queueName,
      status: JOB_STATUS.DEAD_LETTER,
    },
    data: {
      status: JOB_STATUS.PENDING,
      attempts: 0,
      runAt: now,
      lastError: null,
    },
  });

  return result.count;
}

export async function getQueueMetrics(queueName = null) {
  const where = queueName ? { queueName } : {};
  const grouped = await db.jobQueueItem.groupBy({
    by: ['status'],
    where,
    _count: { _all: true },
  });

  const counts = {
    PENDING: 0,
    PROCESSING: 0,
    COMPLETED: 0,
    FAILED: 0,
    DEAD_LETTER: 0,
  };

  for (const row of grouped) {
    counts[row.status] = row._count._all;
  }

  return counts;
}
