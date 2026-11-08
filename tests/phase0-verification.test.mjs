/**
 * Phase 0 Architecture Verification Script (ESM)
 * Validates crypto, provider registry, API response conventions, and security utilities.
 */
import assert from 'assert';
import { encryptCredential, decryptCredential } from '../src/lib/crypto.js';
import { BaseSocialProviderAdapter } from '../src/integrations/base-provider.adapter.js';
import { providerRegistry, ProviderRegistry } from '../src/integrations/provider.registry.js';
import { successResponse, errorResponse, paginatedResponse } from '../src/lib/api-response.js';
import { ROLES, ROLE_HIERARCHY, hasMinimumRole, scopeToWorkspace } from '../src/lib/security.js';

async function runVerification() {
  console.log('🧪 Starting Phase 0 Architecture Verification...\n');

  // 1. Verify AES-256-GCM Encryption / Decryption Roundtrip
  console.log('1. Testing AES-256-GCM Credential Encryption...');
  const secretToken = 'EAABsbCS1iHgBAO7sample_facebook_access_token_XYZ987654321';
  const encrypted = encryptCredential(secretToken);
  assert(encrypted && typeof encrypted === 'string', 'Encrypted token should be a string');
  assert(encrypted.split(':').length === 3, 'Encrypted token must have format iv:authTag:ciphertext');
  assert(encrypted !== secretToken, 'Encrypted token must not equal raw plaintext');

  const decrypted = decryptCredential(encrypted);
  assert.strictEqual(decrypted, secretToken, 'Decrypted token must exactly match original plaintext');
  console.log('   ✔ Crypto roundtrip test passed (Confidentiality & Integrity confirmed).');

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
  assert.strictEqual(providerRegistry.get('FACEBOOK'), mockFb, 'Retrieved adapter should match registered instance');
  const supported = providerRegistry.listSupported();
  assert(supported.length >= 1, 'Registry should list registered providers');
  const fbEntry = supported.find((p) => p.platform === 'FACEBOOK');
  assert(fbEntry, 'Facebook entry found in supported list');
  assert.strictEqual(fbEntry.capabilities.directMessages, true);
  console.log('   ✔ Provider Adapter & Registry test passed.');

  // 3. Verify Standard API Response format
  console.log('3. Testing Standard API Response Envelope Format...');
  const dummySuccess = successResponse({ id: 1 }, 'Fetched', 200);
  assert.strictEqual(dummySuccess.status, 200);

  const dummyPaginated = paginatedResponse([{ id: 1 }, { id: 2 }], { page: 1, limit: 10, total: 2 });
  assert.strictEqual(dummyPaginated.status, 200);

  const dummyError = errorResponse('Bad Request', 400, 'BAD_REQUEST');
  assert.strictEqual(dummyError.status, 400);
  console.log('   ✔ API Response helper test passed.');

  // 4. Verify Multi-tenant RBAC & Workspace Scoping
  console.log('4. Testing Multi-Tenant RBAC & Query Scoping...');
  assert.strictEqual(hasMinimumRole(ROLES.OWNER, ROLES.SUPPORT_AGENT), true);
  assert.strictEqual(hasMinimumRole(ROLES.SUPPORT_AGENT, ROLES.ADMINISTRATOR), false);
  assert.strictEqual(hasMinimumRole(ROLES.MANAGER, ROLES.MANAGER), true);

  const testWhere = scopeToWorkspace({ status: 'OPEN' }, 'workspace-uuid-123');
  assert.strictEqual(testWhere.workspaceId, 'workspace-uuid-123');
  assert.strictEqual(testWhere.status, 'OPEN');

  assert.throws(() => {
    scopeToWorkspace({ status: 'OPEN' }, null);
  }, /SECURITY VIOLATION/);
  console.log('   ✔ RBAC and Workspace Scoping test passed.');

  console.log('\n🎉 ALL PHASE 0 ARCHITECTURAL VERIFICATION TESTS PASSED!\n');
}

runVerification().catch((err) => {
  console.error('❌ Verification failed:', err);
  process.exit(1);
});

