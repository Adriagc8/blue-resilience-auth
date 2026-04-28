"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.checkRateLimit = checkRateLimit;
const redis_1 = require("../redis");
const env_1 = require("../config/env");
const PREFIX = 'ratelimit:login:';
async function checkRateLimit(ip) {
    const redis = (0, redis_1.getRedis)();
    if (!redis)
        return { allowed: true };
    const key = `${PREFIX}${ip}`;
    try {
        const count = await redis.incr(key);
        if (count === 1) {
            await redis.expire(key, env_1.env.REDIS_RATE_LIMIT_WINDOW_SEC);
        }
        const ttl = await redis.ttl(key);
        if (count > env_1.env.REDIS_RATE_LIMIT_MAX) {
            return { allowed: false, retryAfter: ttl > 0 ? ttl : env_1.env.REDIS_RATE_LIMIT_WINDOW_SEC };
        }
        return { allowed: true };
    }
    catch {
        return { allowed: true };
    }
}
//# sourceMappingURL=rateLimitService.js.map