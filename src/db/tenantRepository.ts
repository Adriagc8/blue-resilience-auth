import { getPool } from './pool';
import type { Tenant } from '../types';

export async function listTenants(): Promise<Tenant[]> {
  const pool = getPool();
  const result = await pool.query(
    'SELECT id, name, country_region, metadata, created_at, updated_at FROM tenants ORDER BY name'
  );
  return result.rows.map(rowToTenant);
}

export async function getTenantById(id: string): Promise<Tenant | null> {
  const pool = getPool();
  const result = await pool.query(
    'SELECT id, name, country_region, metadata, created_at, updated_at FROM tenants WHERE id = $1',
    [id]
  );
  const row = result.rows[0];
  return row ? rowToTenant(row) : null;
}

export async function createTenant(data: {
  name: string;
  country_region?: string;
  metadata?: Record<string, unknown>;
}): Promise<Tenant> {
  const pool = getPool();
  const result = await pool.query(
    `INSERT INTO tenants (name, country_region, metadata)
     VALUES ($1, $2, $3::jsonb)
     RETURNING id, name, country_region, metadata, created_at, updated_at`,
    [data.name, data.country_region ?? null, JSON.stringify(data.metadata ?? {})]
  );
  return rowToTenant(result.rows[0]);
}

export async function updateTenant(
  id: string,
  data: { name?: string; country_region?: string; metadata?: Record<string, unknown> }
): Promise<Tenant | null> {
  const pool = getPool();
  const result = await pool.query(
    `UPDATE tenants SET name = COALESCE($2, name), country_region = COALESCE($3, country_region),
      metadata = COALESCE($4::jsonb, metadata), updated_at = current_timestamp
     WHERE id = $1
     RETURNING id, name, country_region, metadata, created_at, updated_at`,
    [id, data.name ?? null, data.country_region ?? null, data.metadata != null ? JSON.stringify(data.metadata) : null]
  );
  const row = result.rows[0];
  return row ? rowToTenant(row) : null;
}

export async function deleteTenant(id: string): Promise<boolean> {
  const pool = getPool();
  const result = await pool.query('DELETE FROM tenants WHERE id = $1', [id]);
  return (result.rowCount ?? 0) > 0;
}

function rowToTenant(row: Record<string, unknown>): Tenant {
  return {
    id: row.id as string,
    name: row.name as string,
    country_region: row.country_region as string | null,
    metadata: (row.metadata as Record<string, unknown>) ?? {},
    created_at: row.created_at as Date,
    updated_at: row.updated_at as Date,
  };
}
