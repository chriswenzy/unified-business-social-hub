/**
 * Central Provider Registry for managing and retrieving social media platform adapters.
 */
export class ProviderRegistry {
  constructor() {
    this.providers = new Map();
  }

  /**
   * Registers a provider adapter instance.
   * @param {string} platform - Platform key (e.g. 'FACEBOOK', 'INSTAGRAM', 'WHATSAPP')
   * @param {BaseSocialProviderAdapter} adapterInstance - Adapter implementing standard methods
   */
  register(platform, adapterInstance) {
    const key = platform.toUpperCase();
    this.providers.set(key, adapterInstance);
  }

  /**
   * Retrieves an adapter for a given platform.
   * @param {string} platform - Platform key
   * @returns {BaseSocialProviderAdapter}
   */
  get(platform) {
    const key = platform.toUpperCase();
    const adapter = this.providers.get(key);
    if (!adapter) {
      throw new Error(`Social provider adapter for platform '${platform}' is not registered.`);
    }
    return adapter;
  }

  /**
   * Returns list of all registered platform keys and their capabilities.
   */
  listSupported() {
    const list = [];
    for (const [platform, adapter] of this.providers.entries()) {
      list.push({
        platform,
        capabilities: adapter.getCapabilities(),
      });
    }
    return list;
  }

  /**
   * Checks if an adapter is registered for a platform.
   */
  has(platform) {
    return this.providers.has(platform.toUpperCase());
  }
}

// Global singleton
const globalForRegistry = global;
export const providerRegistry = globalForRegistry.providerRegistry || new ProviderRegistry();

if (process.env.NODE_ENV !== 'production') {
  globalForRegistry.providerRegistry = providerRegistry;
}

export default providerRegistry;
