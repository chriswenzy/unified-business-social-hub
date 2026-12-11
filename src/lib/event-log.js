import fs from 'fs';
import path from 'path';

/**
 * Embedded Append-Only Event Log (JSONL)
 * Stores raw simulated webhook and delivery events locally on disk for
 * deterministic replay, idempotency checks, and offline failure reproduction.
 */
export class AppendOnlyEventLog {
  constructor(filePath = null) {
    this.filePath = path.resolve(
      filePath || process.env.EVENT_LOG_PATH || path.join(process.cwd(), 'data', 'event-log.jsonl')
    );
    this.seenKeys = new Set();
    this.sequence = 0;
    this._initialized = false;
  }

  _ensureInitialized() {
    if (this._initialized) return;

    const dir = path.dirname(this.filePath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }

    if (fs.existsSync(this.filePath)) {
      const content = fs.readFileSync(this.filePath, 'utf8');
      const lines = content.split('\n').filter(Boolean);
      for (const line of lines) {
        const entry = JSON.parse(line);
        if (entry.idempotencyKey) {
          this.seenKeys.add(entry.idempotencyKey);
        }
        if (typeof entry.sequence === 'number' && entry.sequence > this.sequence) {
          this.sequence = entry.sequence;
        }
      }
    }

    this._initialized = true;
  }

  /**
   * Appends a new event if its idempotencyKey has not been seen before.
   * Returns { appended: boolean, entry: object | null }.
   */
  append({ platform, eventType, idempotencyKey, virtualTimeMs = 0, payload, signatureValid = true }) {
    this._ensureInitialized();

    if (!idempotencyKey) {
      throw new Error('idempotencyKey is required to append to the event log.');
    }

    if (this.seenKeys.has(idempotencyKey)) {
      return { appended: false, duplicate: true, entry: null };
    }

    const entry = {
      sequence: ++this.sequence,
      platform,
      eventType,
      idempotencyKey,
      virtualTimeMs,
      signatureValid,
      payload,
      recordedAt: new Date().toISOString(),
    };

    fs.appendFileSync(this.filePath, `${JSON.stringify(entry)}\n`, 'utf8');
    this.seenKeys.add(idempotencyKey);

    return { appended: true, duplicate: false, entry };
  }

  /**
   * Reads all logged events in exact append sequence order for deterministic replay.
   */
  readAll() {
    this._ensureInitialized();
    if (!fs.existsSync(this.filePath)) {
      return [];
    }
    const content = fs.readFileSync(this.filePath, 'utf8');
    return content
      .split('\n')
      .filter(Boolean)
      .map((line) => JSON.parse(line));
  }

  stats() {
    this._ensureInitialized();
    return {
      filePath: this.filePath,
      totalEntries: this.sequence,
      uniqueKeys: this.seenKeys.size,
    };
  }
}

const globalForEventLog = global;
export const eventLog = globalForEventLog.eventLog || new AppendOnlyEventLog();

if (process.env.NODE_ENV !== 'production') {
  globalForEventLog.eventLog = eventLog;
}

export default eventLog;
