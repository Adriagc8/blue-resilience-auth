import { getRedis } from '../redis';
import { env } from '../config/env';

const LOCKOUT_PREFIX = 'lockout:';
const FAILED_PREFIX = 'failed:';

function lockoutKey(email: string, tenantId?: string): string {
  const scope = tenantId ? `${tenantId}:${email}` : email;
  return `${LOCKOUT_PREFIX}${scope}`;
}

function failedKey(email: string, tenantId?: string): string {
  const scope = tenantId ? `${tenantId}:${email}` : email;
  return `${FAILED_PREFIX}${scope}`;
}

export async function isLockedOut(email: string, tenantId?: string): Promise<boolean> {
  const redis = getRedis();
  if (!redis) return false;
  try {
    const key = lockoutKey(email, tenantId);
    const exists = await redis.exists(key);
    return exists === 1;
  } catch {
    return false;
  }
}

export async function recordFailedAttempt(email: string, tenantId?: string): Promise<void> {
  const redis = getRedis();
  if (!redis) return;
  const key = failedKey(email, tenantId);
  const lockKey = lockoutKey(email, tenantId);
  try {
    const count = await redis.incr(key);
    if (count === 1) {
      await redis.expire(key, env.REDIS_LOCKOUT_TTL_SEC * 2);
    }
    if (count >= env.REDIS_LOCKOUT_FAILED_ATTEMPTS) {
      await redis.setex(lockKey, env.REDIS_LOCKOUT_TTL_SEC, '1');
    }
  } catch {
    // ignore
  }
}

export async function clearFailedAttempts(email: string, tenantId?: string): Promise<void> {
  const redis = getRedis();
  if (!redis) return;
  try {
    await redis.del(failedKey(email, tenantId));
  } catch {
    // ignore
  }
}

export function getLockoutTtlSeconds(): number {
  return env.REDIS_LOCKOUT_TTL_SEC;
}
