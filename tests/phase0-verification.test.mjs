/**
 * Offline Architecture & Embedded Storage Verification Script (ESM)
 * Validates crypto, provider registry, API envelope, RBAC scoping,
 * append-only event log idempotency/replay, and SQLite job queue + DLQ.
 */
import assert from 'assert';
import fs from 'fs';
import os from 'os';
import path from 'path';
import { encryptCredential, decryptCredential } from '../src/lib/crypto.js';
import { BaseSocialProviderAdapter } from '../src/integrations/base-provider.adapter.js';
import { providerRegistry } from '../src/integrations/provider.registry.js';
import { successResponse, errorResponse, paginatedResponse } from '../src/lib/api-response.js';
import { ROLES, hasMinimumRole, scopeToWorkspace } from '../src/lib/security.js';
import { AppendOnlyEventLog } from '../src/lib/event-log.js';
import { db } from '../src/lib/db.js';
import {
  JOB_STATUS,
  enqueueJob,
  claimNextJob,
  completeJob,
  failJob,
  replayDeadLetters,
} from '../src/lib/job-queue.js';

async function runVerification() {
  console.log('Starting Offline Architecture Verification...\n');

  // 1. Verify AES-256-GCM Encryption / Decryption Roundtrip
  console.log('1. Testing AES-256-GCM Credential Encryption...');
  const secretToken = 'sim_local_token_facebook_account_001';
  const encrypted = encryptCredential(secretToken);
  assert(encrypted && typeof encrypted === 'string', 'Encrypted token should be a string');
  assert(encrypted.split(':').length === 3, 'Encrypted token must have format iv:authTag:ciphertext');
  assert(encrypted !== secretToken, 'Encrypted token must not equal raw plaintext');

  const decrypted = decryptCredential(encrypted);
  assert.strictEqual(decrypted, secretToken, 'Decrypted token must match plaintext');
  console.log('   OK: Crypto roundtrip passed.');

  // 2. Verify Social Provider Interface & Registry
  console.log('2. Testing Social Provider Interface & Registry...');
  class MockFacebookAdapter extends BaseSocialProviderAdapter {
    constructor() {
      super('FACEBOOK');
    }
    getCapabilities() {
      return { directMessages: true, comments: true, webhooks: true };
    }
    async connectAccount() {
      return { status: 'mock_connected' };
    }
  }

  const mockFb = new MockFacebookAdapter();
  providerRegistry.register('FACEBOOK', mockFb);

  assert(providerRegistry.has('FACEBOOK'), 'Registry should contain FACEBOOK');
  assert.strictEqual(providerRegistry.get('FACEBOOK'), mockFb, 'Retrieved adapter should match');
  const supported = providerRegistry.listSupported();
  assert(supported.some((p) => p.platform === 'FACEBOOK' && p.capabilities.directMessages));
  console.log('   OK: Provider adapter & registry passed.');

  // 3. Verify Standard API Response format
  console.log('3. Testing Standard API Response Envelope...');
  assert.strictEqual(successResponse({ id: 1 }, 'Fetched', 200).status, 200);
  assert.strictEqual(paginatedResponse([{ id: 1 }], { page: 1, limit: 10, total: 1 }).status, 200);
  assert.strictEqual(errorResponse('Bad Request', 400, 'BAD_REQUEST').status, 400);
  console.log('   OK: API response helpers passed.');

  // 4. Verify Multi-tenant RBAC & Workspace Scoping
  console.log('4. Testing Multi-Tenant RBAC & Query Scoping...');
  assert.strictEqual(hasMinimumRole(ROLES.OWNER, ROLES.SUPPORT_AGENT), true);
  assert.strictEqual(hasMinimumRole(ROLES.SUPPORT_AGENT, ROLES.ADMINISTRATOR), false);
  assert.strictEqual(hasMinimumRole(ROLES.MANAGER, ROLES.MANAGER), true);

  const testWhere = scopeToWorkspace({ status: 'OPEN' }, 'workspace-uuid-123');
  assert.strictEqual(testWhere.workspaceId, 'workspace-uuid-123');
  assert.throws(() => scopeToWorkspace({ status: 'OPEN' }, null), /SECURITY VIOLATION/);
  console.log('   OK: RBAC and workspace scoping passed.');

  // 5. Verify Append-Only Event Log (Idempotency & Replay)
  console.log('5. Testing Embedded Append-Only Event Log...');
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'social-hub-log-'));
  const tmpLogPath = path.join(tmpDir, 'events.jsonl');
  const log = new AppendOnlyEventLog(tmpLogPath);

  const first = log.append({
    platform: 'WHATSAPP',
    eventType: 'message.created',
    idempotencyKey: 'wa:evt:1',
    virtualTimeMs: 1000,
    payload: { text: 'Hello from simulator' },
  });
  const dup = log.append({
    platform: 'WHATSAPP',
    eventType: 'message.created',
    idempotencyKey: 'wa:evt:1',
    virtualTimeMs: 1005,
    payload: { text: 'Hello from simulator' },
  });
  assert.strictEqual(first.appended, true);
  assert.strictEqual(dup.appended, false);
  assert.strictEqual(dup.duplicate, true);

  const reloaded = new AppendOnlyEventLog(tmpLogPath);
  const replayed = reloaded.readAll();
  assert.strictEqual(replayed.length, 1);
  assert.strictEqual(replayed[0].idempotencyKey, 'wa:evt:1');
  fs.rmSync(tmpDir, { recursive: true, force: true });
  console.log('   OK: Append-only event log idempotency and reload passed.');

  // 6. Verify Embedded SQLite Job Queue, Retries & DLQ Replay
  console.log('6. Testing Embedded SQLite Job Queue & DLQ...');
  const testQueue = `verify-queue-${Date.now()}`;
  const jobKey = `job-${Date.now()}`;

  const q1 = await enqueueJob({
    queueName: testQueue,
    jobKey,
    platform: 'INSTAGRAM',
    accountKey: 'ig-acct-1',
    payload: { msg: 'ping' },
    maxAttempts: 2,
  });
  const qDup = await enqueueJob({
    queueName: testQueue,
    jobKey,
    platform: 'INSTAGRAM',
    accountKey: 'ig-acct-1',
    payload: { msg: 'ping' },
    maxAttempts: 2,
  });
  assert.strictEqual(q1.enqueued, true);
  assert.strictEqual(qDup.duplicate, true);

  const now = new Date();
  const claimed1 = await claimNextJob(testQueue, now);
  assert.strictEqual(claimed1.jobKey, jobKey);
  await failJob(claimed1, new Error('simulated 429'), { baseBackoffMs: 10, now });

  const claimed2 = await claimNextJob(testQueue, new Date(now.getTime() + 100));
  assert.strictEqual(claimed2.attempts, 2);
  const dead = await failJob(claimed2, new Error('simulated outage'), { baseBackoffMs: 10, now });
  assert.strictEqual(dead.status, JOB_STATUS.DEAD_LETTER);

  const replayedCount = await replayDeadLetters(testQueue, now);
  assert.strictEqual(replayedCount, 1);

  const claimed3 = await claimNextJob(testQueue, now);
  const done = await completeJob(claimed3.id, now);
  assert.strictEqual(done.status, JOB_STATUS.COMPLETED);

  await db.jobQueueItem.deleteMany({ where: { queueName: testQueue } });
  await db.$disconnect();
  console.log('   OK: SQLite job queue, idempotency, backoff, and DLQ replay passed.');

  console.log('\nALL OFFLINE VERIFICATION TESTS PASSED.\n');
}

runVerification().catch(async (err) => {
  console.error('Verification failed:', err);
  await db.$disconnect();
  process.exit(1);
});
