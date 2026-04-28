import * as crypto from 'crypto';
import argon2 from 'argon2';
import { getPool } from './pool';
import type { User } from '../types';

export function hashToken(token: string): string {
  return crypto.createHash('sha256').update(token).digest('hex');
}

export async function findUserByEmail(email: string, tenantId?: string): Promise<User | null> {
  const pool = getPool();
  const result = await pool.query(
    `SELECT u.id, u.tenant_id, u.email, u.password_hash, u.active,
            u.regions_allowed, u.datasets_allowed,
            COALESCE(
              (SELECT json_agg(json_build_object('name', r.name, 'scopes', r.scopes))
               FROM user_roles ur JOIN roles r ON r.id = ur.role_id WHERE ur.user_id = u.id),
              '[]'::json
            ) AS roles_data
     FROM users u
     WHERE u.email = $1 AND u.active = true
       AND ($2::uuid IS NULL OR u.tenant_id = $2)`,
    [email, tenantId ?? null]
  );
  const row = result.rows[0];
  if (!row) return null;
  const rolesData = (row.roles_data as Array<{ name: string; scopes: string[] }>) ?? [];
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

export async function findUserById(id: string): Promise<User | null> {
  const pool = getPool();
  const result = await pool.query(
    `SELECT u.id, u.tenant_id, u.email, u.password_hash, u.active,
            u.regions_allowed, u.datasets_allowed,
            COALESCE(
              (SELECT json_agg(json_build_object('name', r.name, 'scopes', r.scopes))
               FROM user_roles ur JOIN roles r ON r.id = ur.role_id WHERE ur.user_id = u.id),
              '[]'::json
            ) AS roles_data
     FROM users u WHERE u.id = $1`,
    [id]
  );
  const row = result.rows[0];
  if (!row) return null;
  const rolesData = (row.roles_data as Array<{ name: string; scopes: string[] }>) ?? [];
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

export async function verifyPassword(user: User, password: string): Promise<boolean> {
  const pool = getPool();
  const result = await pool.query('SELECT password_hash FROM users WHERE id = $1', [user.id]);
  const hash = result.rows[0]?.password_hash;
  if (!hash) return false;
  return argon2.verify(hash, password);
}

export async function saveRefreshToken(
  userId: string,
  tokenHash: string,
  expiresAt: Date
): Promise<void> {
  const pool = getPool();
  await pool.query(
    'INSERT INTO refresh_tokens (user_id, token_hash, expires_at) VALUES ($1, $2, $3)',
    [userId, tokenHash, expiresAt]
  );
}

export async function findRefreshToken(
  tokenHash: string
): Promise<{ userId: string; revokedAt: Date | null; expiresAt: Date } | null> {
  const pool = getPool();
  const result = await pool.query(
    'SELECT user_id, revoked_at, expires_at FROM refresh_tokens WHERE token_hash = $1',
    [tokenHash]
  );
  const row = result.rows[0];
  if (!row) return null;
  return {
    userId: row.user_id,
    revokedAt: row.revoked_at,
    expiresAt: row.expires_at,
  };
}

export async function revokeRefreshToken(tokenHash: string): Promise<void> {
  const pool = getPool();
  await pool.query(
    'UPDATE refresh_tokens SET revoked_at = current_timestamp WHERE token_hash = $1',
    [tokenHash]
  );
}

export async function insertAuditLog(
  userId: string | null,
  action: string,
  details: Record<string, unknown>,
  ip?: string
): Promise<void> {
  const pool = getPool();
  await pool.query(
    'INSERT INTO audit_log (user_id, action, details, ip) VALUES ($1, $2::audit_action, $3, $4)',
    [userId, action, JSON.stringify(details), ip ?? null]
  );
}
