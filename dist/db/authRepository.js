"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.hashToken = hashToken;
exports.findUserByEmail = findUserByEmail;
exports.findUserById = findUserById;
exports.verifyPassword = verifyPassword;
exports.saveRefreshToken = saveRefreshToken;
exports.findRefreshToken = findRefreshToken;
exports.revokeRefreshToken = revokeRefreshToken;
exports.insertAuditLog = insertAuditLog;
const crypto = __importStar(require("crypto"));
const argon2_1 = __importDefault(require("argon2"));
const pool_1 = require("./pool");
function hashToken(token) {
    return crypto.createHash('sha256').update(token).digest('hex');
}
async function findUserByEmail(email, tenantId) {
    const pool = (0, pool_1.getPool)();
    const result = await pool.query(`SELECT u.id, u.tenant_id, u.email, u.password_hash, u.active,
            u.regions_allowed, u.datasets_allowed,
            COALESCE(
              (SELECT json_agg(json_build_object('name', r.name, 'scopes', r.scopes))
               FROM user_roles ur JOIN roles r ON r.id = ur.role_id WHERE ur.user_id = u.id),
              '[]'::json
            ) AS roles_data
     FROM users u
     WHERE u.email = $1 AND u.active = true
       AND ($2::uuid IS NULL OR u.tenant_id = $2)`, [email, tenantId ?? null]);
    const row = result.rows[0];
    if (!row)
        return null;
    const rolesData = row.roles_data ?? [];
    const roles = rolesData.map((r) => r.name);
    const scopes = rolesData.flatMap((r) => (Array.isArray(r.scopes) ? r.scopes : []));
    return {
        id: row.id,
        tenant_id: row.tenant_id,
        email: row.email,
        active: row.active,
        regions_allowed: Array.isArray(row.regions_allowed) ? row.regions_allowed : [],
        datasets_allowed: Array.isArray(row.datasets_allowed) ? row.datasets_allowed : [],
        roles,
        scopes,
    };
}
async function findUserById(id) {
    const pool = (0, pool_1.getPool)();
    const result = await pool.query(`SELECT u.id, u.tenant_id, u.email, u.password_hash, u.active,
            u.regions_allowed, u.datasets_allowed,
            COALESCE(
              (SELECT json_agg(json_build_object('name', r.name, 'scopes', r.scopes))
               FROM user_roles ur JOIN roles r ON r.id = ur.role_id WHERE ur.user_id = u.id),
              '[]'::json
            ) AS roles_data
     FROM users u WHERE u.id = $1`, [id]);
    const row = result.rows[0];
    if (!row)
        return null;
    const rolesData = row.roles_data ?? [];
    const roles = rolesData.map((r) => r.name);
    const scopes = rolesData.flatMap((r) => (Array.isArray(r.scopes) ? r.scopes : []));
    return {
        id: row.id,
        tenant_id: row.tenant_id,
        email: row.email,
        active: row.active,
        regions_allowed: Array.isArray(row.regions_allowed) ? row.regions_allowed : [],
        datasets_allowed: Array.isArray(row.datasets_allowed) ? row.datasets_allowed : [],
        roles,
        scopes,
    };
}
async function verifyPassword(user, password) {
    const pool = (0, pool_1.getPool)();
    const result = await pool.query('SELECT password_hash FROM users WHERE id = $1', [user.id]);
    const hash = result.rows[0]?.password_hash;
    if (!hash)
        return false;
    return argon2_1.default.verify(hash, password);
}
async function saveRefreshToken(userId, tokenHash, expiresAt) {
    const pool = (0, pool_1.getPool)();
    await pool.query('INSERT INTO refresh_tokens (user_id, token_hash, expires_at) VALUES ($1, $2, $3)', [userId, tokenHash, expiresAt]);
}
async function findRefreshToken(tokenHash) {
    const pool = (0, pool_1.getPool)();
    const result = await pool.query('SELECT user_id, revoked_at, expires_at FROM refresh_tokens WHERE token_hash = $1', [tokenHash]);
    const row = result.rows[0];
    if (!row)
        return null;
    return {
        userId: row.user_id,
        revokedAt: row.revoked_at,
        expiresAt: row.expires_at,
    };
}
async function revokeRefreshToken(tokenHash) {
    const pool = (0, pool_1.getPool)();
    await pool.query('UPDATE refresh_tokens SET revoked_at = current_timestamp WHERE token_hash = $1', [tokenHash]);
}
async function insertAuditLog(userId, action, details, ip) {
    const pool = (0, pool_1.getPool)();
    await pool.query('INSERT INTO audit_log (user_id, action, details, ip) VALUES ($1, $2::audit_action, $3, $4)', [userId, action, JSON.stringify(details), ip ?? null]);
}
//# sourceMappingURL=authRepository.js.map