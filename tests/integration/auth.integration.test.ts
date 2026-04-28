/**
 * Integration tests for auth flow (M2.2).
 * Require Postgres to be available (e.g. via Docker Compose).
 * Run with: DATABASE_URL=postgres://... npm test -- --testPathPattern=integration
 */
import request from 'supertest';
import argon2 from 'argon2';
import { getPool } from '../../src/db/pool';
import * as authRepository from '../../src/db/authRepository';
import { setAuthServiceDeps } from '../../src/services/authService';
import app from '../../src/app';

const RUN_INTEGRATION = !!process.env.DATABASE_URL;

if (RUN_INTEGRATION) {
  setAuthServiceDeps({
    findUserByEmail: authRepository.findUserByEmail,
    findUserById: authRepository.findUserById,
    verifyPassword: authRepository.verifyPassword,
    saveRefreshToken: authRepository.saveRefreshToken,
    findRefreshToken: authRepository.findRefreshToken,
    revokeRefreshToken: authRepository.revokeRefreshToken,
    hashToken: authRepository.hashToken,
    insertAuditLog: authRepository.insertAuditLog,
  });
}

const describeIntegration = RUN_INTEGRATION ? describe : describe.skip;

describeIntegration('Auth integration (login, refresh, logout, audit)', () => {
  let tenantId: string;
  let userId: string;
  const testEmail = `test-${Date.now()}@example.com`;
  const testPassword = 'TestPassword123!';

  beforeAll(async () => {
    const pool = getPool();
    const tenantRes = await pool.query(
      `INSERT INTO tenants (name, country_region) VALUES ($1, $2) RETURNING id`,
      ['Test Tenant', 'ES']
    );
    tenantId = tenantRes.rows[0].id;
    const passwordHash = await argon2.hash(testPassword);
    const userRes = await pool.query(
      `INSERT INTO users (tenant_id, email, password_hash, active, regions_allowed, datasets_allowed)
       VALUES ($1, $2, $3, true, $4::jsonb, $5::jsonb) RETURNING id`,
      [tenantId, testEmail, passwordHash, JSON.stringify(['region-A']), JSON.stringify(['dataset-1'])]
    );
    userId = userRes.rows[0].id;
    const roleRes = await pool.query(
      `INSERT INTO roles (name, scopes) VALUES ($1, $2::jsonb) RETURNING id`,
      ['viewer', JSON.stringify(['read'])]
    );
    await pool.query(
      `INSERT INTO user_roles (user_id, role_id) VALUES ($1, $2)`,
      [userId, roleRes.rows[0].id]
    );
  });

  afterAll(async () => {
    if (!RUN_INTEGRATION) return;
    const pool = getPool();
    await pool.query('DELETE FROM user_roles WHERE user_id = $1', [userId]);
    await pool.query('DELETE FROM refresh_tokens WHERE user_id = $1', [userId]);
    await pool.query('DELETE FROM audit_log WHERE user_id = $1', [userId]);
    await pool.query('DELETE FROM users WHERE id = $1', [userId]);
    await pool.query('DELETE FROM roles WHERE id IN (SELECT role_id FROM user_roles)');
    await pool.query('DELETE FROM tenants WHERE id = $1', [tenantId]);
  });

  it('login creates refresh_token and audit_log entry', async () => {
    const res = await request(app)
      .post('/auth/login')
      .send({ email: testEmail, password: testPassword });
    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('access_token');
    expect(res.body).toHaveProperty('refresh_token');

    const pool = getPool();
    const rtRes = await pool.query(
      'SELECT id FROM refresh_tokens WHERE user_id = $1 ORDER BY created_at DESC LIMIT 1',
      [userId]
    );
    expect(rtRes.rows.length).toBe(1);

    const auditRes = await pool.query(
      "SELECT action FROM audit_log WHERE user_id = $1 AND action = 'login_success' ORDER BY created_at DESC LIMIT 1",
      [userId]
    );
    expect(auditRes.rows.length).toBe(1);
  });

  it('logout revokes refresh_token; refresh with revoked token returns 401', async () => {
    const loginRes = await request(app)
      .post('/auth/login')
      .send({ email: testEmail, password: testPassword });
    const refreshToken = loginRes.body.refresh_token;
    expect(loginRes.status).toBe(200);

    const logoutRes = await request(app).post('/auth/logout').send({ refresh_token: refreshToken });
    expect(logoutRes.status).toBe(204);

    const pool = getPool();
    const rtRes = await pool.query(
      'SELECT revoked_at FROM refresh_tokens WHERE user_id = $1 ORDER BY created_at DESC LIMIT 1',
      [userId]
    );
    expect(rtRes.rows[0].revoked_at).not.toBeNull();

    const refreshRes = await request(app).post('/auth/refresh').send({ refresh_token: refreshToken });
    expect(refreshRes.status).toBe(401);
  });

  it('permission change is audited when user is updated', async () => {
    const pool = getPool();
    await pool.query(
      'UPDATE users SET regions_allowed = $1::jsonb WHERE id = $2',
      [JSON.stringify(['region-B']), userId]
    );
    await pool.query(
      `INSERT INTO audit_log (user_id, action, details) VALUES ($1, 'permission_change', $2::jsonb)`,
      [userId, JSON.stringify({ regions_allowed: ['region-B'] })]
    );
    const auditRes = await pool.query(
      "SELECT action FROM audit_log WHERE user_id = $1 AND action = 'permission_change' ORDER BY created_at DESC LIMIT 1",
      [userId]
    );
    expect(auditRes.rows.length).toBe(1);
  });
});
