import Redis from 'ioredis';
import { logger } from '../utils/logger';

const redisUrl = process.env.REDIS_URL;
let client: Redis | null = null;

if (redisUrl && redisUrl.trim() !== '') {
  client = new Redis(redisUrl);

  client.on('error', (err: Error) => {
    logger.error('Redis error:', err);
  });

  client.on('connect', () => {
    logger.info('✅ Redis connected successfully');
  });
} else {
  logger.warn('⚠️ Redis disabled (REDIS_URL is empty)');
}

export const connectRedis = async () => {
  // No-op function for backward compatibility
};

export const cacheService = {
  async set(key: string, value: any, ttlSeconds?: number) {
    if (!client) return;
    if (ttlSeconds) {
      await client.set(key, JSON.stringify(value), 'EX', ttlSeconds);
    } else {
      await client.set(key, JSON.stringify(value));
    }
  },

  async get<T = any>(key: string): Promise<T | null> {
    if (!client) return null;
    const val = await client.get(key);
    return val ? (JSON.parse(val) as T) : null;
  },

  async del(key: string) {
    if (!client) return;
    await client.del(key);
  },

  async delPattern(pattern: string) {
    if (!client) return;
    const keys = await client.keys(pattern);
    if (keys.length > 0) {
      await client.del(...keys);
    }
  },
};
