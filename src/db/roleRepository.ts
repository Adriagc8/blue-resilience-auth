import { getPool } from './pool';
import type { Role } from '../types';

export async function listRoles(tenantId?: string): Promise<Role[]> {
  const pool = getPool();
  const result = await pool.query(
    `SELECT id, name, scopes, tenant_id, created_at, updated_at FROM roles
     WHERE $1::uuid IS NULL OR tenant_id = $1
     ORDER BY name`,
    [tenantId ?? null]
  );
  return result.rows.map(rowToRole);
}

export async function getRoleById(id: string): Promise<Role | null> {
  const pool = getPool();
  const result = await pool.query(
    'SELECT id, name, scopes, tenant_id, created_at, updated_at FROM roles WHERE id = $1',
    [id]
  );
  const row = result.rows[0];
  return row ? rowToRole(row) : null;
}

export async function createRole(data: {
  name: string;
  scopes?: string[];
  tenant_id?: string;
}): Promise<Role> {
  const pool = getPool();
  const result = await pool.query(
    `INSERT INTO roles (name, scopes, tenant_id)
     VALUES ($1, $2::jsonb, $3::uuid)
     RETURNING id, name, scopes, tenant_id, created_at, updated_at`,
    [data.name, JSON.stringify(data.scopes ?? []), data.tenant_id ?? null]
  );
  return rowToRole(result.rows[0]);
}

export async function updateRole(
  id: string,
  data: { name?: string; scopes?: string[]; tenant_id?: string | null }
): Promise<Role | null> {
  const pool = getPool();
  const result = await pool.query(
    `UPDATE roles SET name = COALESCE($2, name), scopes = COALESCE($3::jsonb, scopes),
      tenant_id = COALESCE($4::uuid, tenant_id), updated_at = current_timestamp
     WHERE id = $1
     RETURNING id, name, scopes, tenant_id, created_at, updated_at`,
    [id, data.name ?? null, data.scopes != null ? JSON.stringify(data.scopes) : null, data.tenant_id ?? null]
  );
  const row = result.rows[0];
  return row ? rowToRole(row) : null;
}

function rowToRole(row: Record<string, unknown>): Role {
  return {
    id: row.id as string,
    name: row.name as string,
    scopes: Array.isArray(row.scopes) ? row.scopes : [],
    tenant_id: row.tenant_id as string | null,
    created_at: row.created_at as Date,
    updated_at: row.updated_at as Date,
  };
}
