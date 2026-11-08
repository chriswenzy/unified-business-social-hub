/**
 * Base Abstract Class for all Social Media Providers (Meta, WhatsApp, Telegram, X, etc.)
 * Every provider adapter extends this class and overrides supported capabilities.
 */
export class BaseSocialProviderAdapter {
  constructor(platformKey) {
    if (!platformKey) {
      throw new Error('A social platform identifier is required to initialize an adapter.');
    }
    this.platformKey = platformKey;
  }

  /**
   * Returns a map of capabilities supported by this provider.
   * e.g. { directMessages: true, comments: false, templates: true, webhooks: true }
   */
  getCapabilities() {
    return {
      directMessages: false,
      comments: false,
      mediaUploads: false,
      templates: false,
      readReceipts: false,
      deliveryReceipts: false,
      webhooks: false,
    };
  }

  /**
   * Generates authorization URL or completes OAuth exchange to connect an account.
   */
  async connectAccount(params = {}) {
    throw new Error(`connectAccount() is not implemented for ${this.platformKey}`);
  }

  /**
   * Refreshes an expired or expiring OAuth access token using a refresh token.
   */
  async refreshToken(credentials = {}) {
    throw new Error(`refreshToken() is not implemented for ${this.platformKey}`);
  }

  /**
   * Revokes tokens and disconnects the account from external provider.
   */
  async disconnectAccount(credentials = {}) {
    throw new Error(`disconnectAccount() is not implemented for ${this.platformKey}`);
  }

  /**
   * Subscribes application to incoming webhooks on the provider's platform.
   */
  async subscribeWebhooks(credentials = {}, webhookUrl) {
    throw new Error(`subscribeWebhooks() is not implemented for ${this.platformKey}`);
  }

  /**
   * Verifies authenticity and signature of an incoming webhook request.
   */
  async verifyWebhook(request = {}, secret = '') {
    throw new Error(`verifyWebhook() is not implemented for ${this.platformKey}`);
  }

  /**
   * Transforms provider-specific payload into unified normalized format:
   * {
   *   externalMessageId,
   *   externalConversationId,
   *   sender: { id, name, avatar },
   *   recipient: { id },
   *   direction: 'INCOMING' | 'OUTGOING',
   *   content: string,
   *   attachments: [{ type, url, mimeType }],
   *   timestamp: Date,
   *   raw: object
   * }
   */
  normalizeIncomingMessage(rawPayload = {}) {
    throw new Error(`normalizeIncomingMessage() is not implemented for ${this.platformKey}`);
  }

  /**
   * Sends an outgoing message (text, media, or template) to the customer on the external platform.
   */
  async sendMessage(params = {}) {
    throw new Error(`sendMessage() is not implemented for ${this.platformKey}`);
  }

  /**
   * Fetches conversation threads from provider API if supported.
   */
  async fetchConversations(credentials = {}, options = {}) {
    throw new Error(`fetchConversations() is not implemented for ${this.platformKey}`);
  }

  /**
   * Fetches historical messages for a given conversation thread.
   */
  async fetchMessageHistory(credentials = {}, threadId, options = {}) {
    throw new Error(`fetchMessageHistory() is not implemented for ${this.platformKey}`);
  }
}

export default BaseSocialProviderAdapter;

