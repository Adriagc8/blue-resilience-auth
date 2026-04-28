"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.listRoles = listRoles;
exports.getRoleById = getRoleById;
exports.createRole = createRole;
exports.updateRole = updateRole;
const pool_1 = require("./pool");
async function listRoles(tenantId) {
    const pool = (0, pool_1.getPool)();
    const result = await pool.query(`SELECT id, name, scopes, tenant_id, created_at, updated_at FROM roles
     WHERE $1::uuid IS NULL OR tenant_id = $1
     ORDER BY name`, [tenantId ?? null]);
    return result.rows.map(rowToRole);
}
async function getRoleById(id) {
    const pool = (0, pool_1.getPool)();
    const result = await pool.query('SELECT id, name, scopes, tenant_id, created_at, updated_at FROM roles WHERE id = $1', [id]);
    const row = result.rows[0];
    return row ? rowToRole(row) : null;
}
async function createRole(data) {
    const pool = (0, pool_1.getPool)();
    const result = await pool.query(`INSERT INTO roles (name, scopes, tenant_id)
     VALUES ($1, $2::jsonb, $3::uuid)
     RETURNING id, name, scopes, tenant_id, created_at, updated_at`, [data.name, JSON.stringify(data.scopes ?? []), data.tenant_id ?? null]);
    return rowToRole(result.rows[0]);
}
async function updateRole(id, data) {
    const pool = (0, pool_1.getPool)();
    const result = await pool.query(`UPDATE roles SET name = COALESCE($2, name), scopes = COALESCE($3::jsonb, scopes),
      tenant_id = COALESCE($4::uuid, tenant_id), updated_at = current_timestamp
     WHERE id = $1
     RETURNING id, name, scopes, tenant_id, created_at, updated_at`, [id, data.name ?? null, data.scopes != null ? JSON.stringify(data.scopes) : null, data.tenant_id ?? null]);
    const row = result.rows[0];
    return row ? rowToRole(row) : null;
}
function rowToRole(row) {
    return {
        id: row.id,
        name: row.name,
        scopes: Array.isArray(row.scopes) ? row.scopes : [],
        tenant_id: row.tenant_id,
        created_at: row.created_at,
        updated_at: row.updated_at,
    };
}
//# sourceMappingURL=roleRepository.js.map