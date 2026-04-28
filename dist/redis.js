"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRedis = getRedis;
exports.closeRedis = closeRedis;
const ioredis_1 = __importDefault(require("ioredis"));
const env_1 = require("./config/env");
let client = null;
function getRedis() {
    if (!env_1.env.REDIS_URL)
        return null;
    if (!client) {
        client = new ioredis_1.default(env_1.env.REDIS_URL, { maxRetriesPerRequest: 2 });
    }
    return client;
}
async function closeRedis() {
    if (client) {
        await client.quit();
        client = null;
    }
}
//# sourceMappingURL=redis.js.map