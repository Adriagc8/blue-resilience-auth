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
exports.findUserByEmail = exports.findUserById = void 0;
exports.listUsers = listUsers;
exports.createUser = createUser;
exports.updateUser = updateUser;
exports.deleteUser = deleteUser;
const argon2_1 = __importDefault(require("argon2"));
const pool_1 = require("./pool");
const authRepository = __importStar(require("./authRepository"));
const authRepository_1 = require("./authRepository");
var authRepository_2 = require("./authRepository");
Object.defineProperty(exports, "findUserById", { enumerable: true, get: function () { return authRepository_2.findUserById; } });
Object.defineProperty(exports, "findUserByEmail", { enumerable: true, get: function () { return authRepository_2.findUserByEmail; } });
async function listUsers(tenantId) {
    const pool = (0, pool_1.getPool)();
    const result = await pool.query(`SELECT u.id, u.tenant_id, u.email, u.active, u.regions_allowed, u.datasets_allowed,
            COALESCE(
              (SELECT json_agg(json_build_object('name', r.name, 'scopes', r.scopes))
               FROM user_roles ur JOIN roles r ON r.id = ur.role_id WHERE ur.user_id = u.id),
              '[]'::json
            ) AS roles_data
     FROM users u
     WHERE $1::uuid IS NULL OR u.tenant_id = $1
     ORDER BY u.email`, [tenantId ?? null]);
    return result.rows.map(rowToUser);
}
async function createUser(data) {
    const pool = (0, pool_1.getPool)();
    const passwordHash = await argon2_1.default.hash(data.password);
    const result = await pool.query(`INSERT INTO users (tenant_id, email, password_hash, active, regions_allowed, datasets_allowed)
     VALUES ($1, $2, $3, $4, $5::jsonb, $6::jsonb)
     RETURNING id, tenant_id, email, active, regions_allowed, datasets_allowed`, [
        data.tenant_id,
        data.email,
        passwordHash,
        data.active ?? true,
        JSON.stringify(data.regions_allowed ?? []),
        JSON.stringify(data.datasets_allowed ?? []),
    ]);
    const row = result.rows[0];
    const userId = row.id;
    if (data.role_ids?.length) {
        for (const roleId of data.role_ids) {
            await pool.query('INSERT INTO user_roles (user_id, role_id) VALUES ($1, $2)', [userId, roleId]);
        }
    }
    const user = await authRepository.findUserById(userId);
    if (!user)
        throw new Error('User not found after create');
    return user;
}
async function updateUser(id, data) {
    const pool = (0, pool_1.getPool)();
    const updates = [];
    const values = [];
    let i = 1;
    if (data.email != null) {
        updates.push(`email = $${i++}`);
        values.push(data.email);
    }
    if (data.password != null) {
        const hash = await argon2_1.default.hash(data.password);
        updates.push(`password_hash = $${i++}`);
        values.push(hash);
    }
    if (data.active != null) {
        updates.push(`active = $${i++}`);
        values.push(data.active);
    }
    if (data.regions_allowed != null) {
        updates.push(`regions_allowed = $${i++}::jsonb`);
        values.push(JSON.stringify(data.regions_allowed));
    }
    if (data.datasets_allowed != null) {
        updates.push(`datasets_allowed = $${i++}::jsonb`);
        values.push(JSON.stringify(data.datasets_allowed));
    }
    if (updates.length > 0) {
        updates.push('updated_at = current_timestamp');
        values.push(id);
        await pool.query(`UPDATE users SET ${updates.join(', ')} WHERE id = $${i}`, values);
    }
    if (data.role_ids != null) {
        await pool.query('DELETE FROM user_roles WHERE user_id = $1', [id]);
        for (const roleId of data.role_ids) {
            await pool.query('INSERT INTO user_roles (user_id, role_id) VALUES ($1, $2)', [id, roleId]);
        }
    }
    const permissionChanged = data.regions_allowed != null || data.datasets_allowed != null || data.role_ids != null;
    if (permissionChanged) {
        const details = {};
        if (data.regions_allowed != null)
            details.regions_allowed = data.regions_allowed;
        if (data.datasets_allowed != null)
            details.datasets_allowed = data.datasets_allowed;
        if (data.role_ids != null)
            details.role_ids = data.role_ids;
        await (0, authRepository_1.insertAuditLog)(id, 'permission_change', details);
    }
    return authRepository.findUserById(id);
}
async function deleteUser(id) {
    const pool = (0, pool_1.getPool)();
    const result = await pool.query('DELETE FROM users WHERE id = $1', [id]);
    return (result.rowCount ?? 0) > 0;
}
function rowToUser(row) {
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
//# sourceMappingURL=userRepository.js.map