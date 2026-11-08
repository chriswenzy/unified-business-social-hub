import Redis from 'ioredis';

/**
 * Singleton Redis connection manager for caching, pub/sub, and BullMQ queue coordination.
 */
const globalForRedis = global;

function createRedisClient() {
  const redisUrl = process.env.REDIS_URL || 'redis://localhost:6379';
  
  const client = new Redis(redisUrl, {
    maxRetriesPerRequest: null,
    enableReadyCheck: false,
    retryStrategy(times) {
      const delay = Math.min(times * 200, 3000);
      return delay;
    },
    reconnectOnError(err) {
      const targetError = 'READONLY';
      if (err.message.includes(targetError)) {
        return true;
      }
      return false;
    },
    lazyConnect: true,
  });

  client.on('error', (err) => {
    // Avoid noisy unhandled logs in development when Redis is not running
    if (process.env.NODE_ENV === 'development') {
      console.warn(`[Redis warning]: ${err.message}`);
    } else {
      console.error('[Redis error]:', err);
    }
  });

  return client;
}

export const redis = globalForRedis.redis || createRedisClient();

if (process.env.NODE_ENV !== 'production') {
  globalForRedis.redis = redis;
}

export default redis;

