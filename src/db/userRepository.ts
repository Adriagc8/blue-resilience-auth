import argon2 from 'argon2';
import { getPool } from './pool';
import * as authRepository from './authRepository';
import { insertAuditLog } from './authRepository';
import type { User } from '../types';

export { findUserById, findUserByEmail } from './authRepository';

export async function listUsers(tenantId?: string): Promise<User[]> {
  const pool = getPool();
  const result = await pool.query(
    `SELECT u.id, u.tenant_id, u.email, u.active, u.regions_allowed, u.datasets_allowed,
            COALESCE(
              (SELECT json_agg(json_build_object('name', r.name, 'scopes', r.scopes))
               FROM user_roles ur JOIN roles r ON r.id = ur.role_id WHERE ur.user_id = u.id),
              '[]'::json
            ) AS roles_data
     FROM users u
     WHERE $1::uuid IS NULL OR u.tenant_id = $1
     ORDER BY u.email`,
    [tenantId ?? null]
  );
  return result.rows.map(rowToUser);
}

export async function createUser(data: {
  tenant_id: string;
  email: string;
  password: string;
  active?: boolean;
  regions_allowed?: string[];
  datasets_allowed?: string[];
  role_ids?: string[];
}): Promise<User> {
  const pool = getPool();
  const passwordHash = await argon2.hash(data.password);
  const result = await pool.query(
    `INSERT INTO users (tenant_id, email, password_hash, active, regions_allowed, datasets_allowed)
     VALUES ($1, $2, $3, $4, $5::jsonb, $6::jsonb)
     RETURNING id, tenant_id, email, active, regions_allowed, datasets_allowed`,
    [
      data.tenant_id,
      data.email,
      passwordHash,
      data.active ?? true,
      JSON.stringify(data.regions_allowed ?? []),
      JSON.stringify(data.datasets_allowed ?? []),
    ]
  );
  const row = result.rows[0];
  const userId = row.id;
  if (data.role_ids?.length) {
    for (const roleId of data.role_ids) {
      await pool.query('INSERT INTO user_roles (user_id, role_id) VALUES ($1, $2)', [userId, roleId]);
    }
  }
  const user = await authRepository.findUserById(userId);
  if (!user) throw new Error('User not found after create');
  return user;
}

export async function updateUser(
  id: string,
  data: {
    email?: string;
    password?: string;
    active?: boolean;
    regions_allowed?: string[];
    datasets_allowed?: string[];
    role_ids?: string[];
  }
): Promise<User | null> {
  const pool = getPool();
  const updates: string[] = [];
  const values: unknown[] = [];
  let i = 1;
  if (data.email != null) {
    updates.push(`email = $${i++}`);
    values.push(data.email);
  }
  if (data.password != null) {
    const hash = await argon2.hash(data.password);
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
    await pool.query(
      `UPDATE users SET ${updates.join(', ')} WHERE id = $${i}`,
      values
    );
  }
  if (data.role_ids != null) {
    await pool.query('DELETE FROM user_roles WHERE user_id = $1', [id]);
    for (const roleId of data.role_ids) {
      await pool.query('INSERT INTO user_roles (user_id, role_id) VALUES ($1, $2)', [id, roleId]);
    }
  }
  const permissionChanged =
    data.regions_allowed != null || data.datasets_allowed != null || data.role_ids != null;
  if (permissionChanged) {
    const details: Record<string, unknown> = {};
    if (data.regions_allowed != null) details.regions_allowed = data.regions_allowed;
    if (data.datasets_allowed != null) details.datasets_allowed = data.datasets_allowed;
    if (data.role_ids != null) details.role_ids = data.role_ids;
    await insertAuditLog(id, 'permission_change', details);
  }
  return authRepository.findUserById(id);
}

export async function deleteUser(id: string): Promise<boolean> {
  const pool = getPool();
  const result = await pool.query('DELETE FROM users WHERE id = $1', [id]);
  return (result.rowCount ?? 0) > 0;
}

function rowToUser(row: Record<string, unknown>): User {
  const rolesData = (row.roles_data as Array<{ name: string; scopes: string[] }>) ?? [];
  const roles = rolesData.map((r) => r.name);
  const scopes = rolesData.flatMap((r) => (Array.isArray(r.scopes) ? r.scopes : []));
  return {
    id: row.id as string,
    tenant_id: row.tenant_id as string,
    email: row.email as string,
    active: row.active as boolean,
    regions_allowed: Array.isArray(row.regions_allowed) ? row.regions_allowed : [],
    datasets_allowed: Array.isArray(row.datasets_allowed) ? row.datasets_allowed : [],
    roles,
    scopes,
  };
}
