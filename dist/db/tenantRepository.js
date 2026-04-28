"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.listTenants = listTenants;
exports.getTenantById = getTenantById;
exports.createTenant = createTenant;
exports.updateTenant = updateTenant;
exports.deleteTenant = deleteTenant;
const pool_1 = require("./pool");
async function listTenants() {
    const pool = (0, pool_1.getPool)();
    const result = await pool.query('SELECT id, name, country_region, metadata, created_at, updated_at FROM tenants ORDER BY name');
    return result.rows.map(rowToTenant);
}
async function getTenantById(id) {
    const pool = (0, pool_1.getPool)();
    const result = await pool.query('SELECT id, name, country_region, metadata, created_at, updated_at FROM tenants WHERE id = $1', [id]);
    const row = result.rows[0];
    return row ? rowToTenant(row) : null;
}
async function createTenant(data) {
    const pool = (0, pool_1.getPool)();
    const result = await pool.query(`INSERT INTO tenants (name, country_region, metadata)
     VALUES ($1, $2, $3::jsonb)
     RETURNING id, name, country_region, metadata, created_at, updated_at`, [data.name, data.country_region ?? null, JSON.stringify(data.metadata ?? {})]);
    return rowToTenant(result.rows[0]);
}
async function updateTenant(id, data) {
    const pool = (0, pool_1.getPool)();
    const result = await pool.query(`UPDATE tenants SET name = COALESCE($2, name), country_region = COALESCE($3, country_region),
      metadata = COALESCE($4::jsonb, metadata), updated_at = current_timestamp
     WHERE id = $1
     RETURNING id, name, country_region, metadata, created_at, updated_at`, [id, data.name ?? null, data.country_region ?? null, data.metadata != null ? JSON.stringify(data.metadata) : null]);
    const row = result.rows[0];
    return row ? rowToTenant(row) : null;
}
async function deleteTenant(id) {
    const pool = (0, pool_1.getPool)();
    const result = await pool.query('DELETE FROM tenants WHERE id = $1', [id]);
    return (result.rowCount ?? 0) > 0;
}
function rowToTenant(row) {
    return {
        id: row.id,
        name: row.name,
        country_region: row.country_region,
        metadata: row.metadata ?? {},
        created_at: row.created_at,
        updated_at: row.updated_at,
    };
}
//# sourceMappingURL=tenantRepository.js.map