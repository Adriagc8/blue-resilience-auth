"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.isLockedOut = isLockedOut;
exports.recordFailedAttempt = recordFailedAttempt;
exports.clearFailedAttempts = clearFailedAttempts;
exports.getLockoutTtlSeconds = getLockoutTtlSeconds;
const redis_1 = require("../redis");
const env_1 = require("../config/env");
const LOCKOUT_PREFIX = 'lockout:';
const FAILED_PREFIX = 'failed:';
function lockoutKey(email, tenantId) {
    const scope = tenantId ? `${tenantId}:${email}` : email;
    return `${LOCKOUT_PREFIX}${scope}`;
}
function failedKey(email, tenantId) {
    const scope = tenantId ? `${tenantId}:${email}` : email;
    return `${FAILED_PREFIX}${scope}`;
}
async function isLockedOut(email, tenantId) {
    const redis = (0, redis_1.getRedis)();
    if (!redis)
        return false;
    try {
        const key = lockoutKey(email, tenantId);
        const exists = await redis.exists(key);
        return exists === 1;
    }
    catch {
        return false;
    }
}
async function recordFailedAttempt(email, tenantId) {
    const redis = (0, redis_1.getRedis)();
    if (!redis)
        return;
    const key = failedKey(email, tenantId);
    const lockKey = lockoutKey(email, tenantId);
    try {
        const count = await redis.incr(key);
        if (count === 1) {
            await redis.expire(key, env_1.env.REDIS_LOCKOUT_TTL_SEC * 2);
        }
        if (count >= env_1.env.REDIS_LOCKOUT_FAILED_ATTEMPTS) {
            await redis.setex(lockKey, env_1.env.REDIS_LOCKOUT_TTL_SEC, '1');
        }
    }
    catch {
        // ignore
    }
}
async function clearFailedAttempts(email, tenantId) {
    const redis = (0, redis_1.getRedis)();
    if (!redis)
        return;
    try {
        await redis.del(failedKey(email, tenantId));
    }
    catch {
        // ignore
    }
}
function getLockoutTtlSeconds() {
    return env_1.env.REDIS_LOCKOUT_TTL_SEC;
}
//# sourceMappingURL=lockoutService.js.map