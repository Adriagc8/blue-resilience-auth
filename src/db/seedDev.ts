import 'dotenv/config';
import argon2 from 'argon2';
import { getPool, closePool } from './pool';

type SeedConfig = {
  tenantName: string;
  countryRegion: string;
  adminEmail: string;
  adminPassword: string;
};

function getSeedConfig(): SeedConfig {
  const tenantName = process.env.SEED_TENANT_NAME ?? 'Demo Tenant';
  const countryRegion = process.env.SEED_TENANT_COUNTRY_REGION ?? 'ES';
  const adminEmail = process.env.SEED_ADMIN_EMAIL ?? 'admin@local';
  const adminPassword = process.env.SEED_ADMIN_PASSWORD ?? 'ChangeMe123!';
  return { tenantName, countryRegion, adminEmail, adminPassword };
}

async function main(): Promise<void> {
  const cfg = getSeedConfig();
  const pool = getPool();

  const tenant = await getOrCreateTenant(pool, cfg.tenantName, cfg.countryRegion);
  const adminRole = await getOrCreateRole(pool, 'admin', ['admin'], null);
  const passwordHash = await argon2.hash(cfg.adminPassword);
  const user = await getOrCreateUser(pool, tenant.id, cfg.adminEmail, passwordHash);
  await ensureUserRole(pool, user.id, adminRole.id);

  // eslint-disable-next-line no-console
  console.log('Seed completed');
  // eslint-disable-next-line no-console
  console.log('tenant_id:', tenant.id);
  // eslint-disable-next-line no-console
  console.log('admin_email:', cfg.adminEmail);
  // eslint-disable-next-line no-console
  console.log('admin_password:', cfg.adminPassword);
}

async function getOrCreateTenant(
  pool: ReturnType<typeof getPool>,
  name: string,
  countryRegion: string
): Promise<{ id: string }> {
  const existing = await pool.query('SELECT id FROM tenants WHERE name = $1 LIMIT 1', [name]);
  if (existing.rows[0]?.id) return { id: existing.rows[0].id };
  const created = await pool.query(
    'INSERT INTO tenants (name, country_region) VALUES ($1, $2) RETURNING id',
    [name, countryRegion]
  );
  return { id: created.rows[0].id };
}

async function getOrCreateRole(
  pool: ReturnType<typeof getPool>,
  name: string,
  scopes: string[],
  tenantId: string | null
): Promise<{ id: string }> {
  const existing = await pool.query(
    'SELECT id FROM roles WHERE name = $1 AND (($2::uuid IS NULL AND tenant_id IS NULL) OR tenant_id = $2) LIMIT 1',
    [name, tenantId]
  );
  if (existing.rows[0]?.id) return { id: existing.rows[0].id };
  const created = await pool.query(
    'INSERT INTO roles (name, scopes, tenant_id) VALUES ($1, $2::jsonb, $3::uuid) RETURNING id',
    [name, JSON.stringify(scopes), tenantId]
  );
  return { id: created.rows[0].id };
}

async function getOrCreateUser(
  pool: ReturnType<typeof getPool>,
  tenantId: string,
  email: string,
  passwordHash: string
): Promise<{ id: string }> {
  const existing = await pool.query(
    'SELECT id FROM users WHERE tenant_id = $1 AND email = $2 LIMIT 1',
    [tenantId, email]
  );
  if (existing.rows[0]?.id) return { id: existing.rows[0].id };
  const created = await pool.query(
    `INSERT INTO users (tenant_id, email, password_hash, active, regions_allowed, datasets_allowed)
     VALUES ($1, $2, $3, true, '[]'::jsonb, '[]'::jsonb)
     RETURNING id`,
    [tenantId, email, passwordHash]
  );
  return { id: created.rows[0].id };
}

async function ensureUserRole(
  pool: ReturnType<typeof getPool>,
  userId: string,
  roleId: string
): Promise<void> {
  await pool.query(
    'INSERT INTO user_roles (user_id, role_id) VALUES ($1, $2) ON CONFLICT DO NOTHING',
    [userId, roleId]
  );
}

main()
  .catch((err) => {
    // eslint-disable-next-line no-console
    console.error(err);
    process.exitCode = 1;
  })
  .finally(async () => {
    await closePool();
  });

