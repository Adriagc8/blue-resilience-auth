import { getRedis } from '../redis';
import { env } from '../config/env';

const PREFIX = 'ratelimit:login:';

export async function checkRateLimit(ip: string): Promise<{ allowed: boolean; retryAfter?: number }> {
  const redis = getRedis();
  if (!redis) return { allowed: true };

  const key = `${PREFIX}${ip}`;
  try {
    const count = await redis.incr(key);
    if (count === 1) {
      await redis.expire(key, env.REDIS_RATE_LIMIT_WINDOW_SEC);
    }
    const ttl = await redis.ttl(key);
    if (count > env.REDIS_RATE_LIMIT_MAX) {
      return { allowed: false, retryAfter: ttl > 0 ? ttl : env.REDIS_RATE_LIMIT_WINDOW_SEC };
    }
    return { allowed: true };
  } catch {
    return { allowed: true };
  }
}
