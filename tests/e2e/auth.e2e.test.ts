/**
 * E2E test for auth flow (M2.6).
 * Run with stack up: docker-compose up -d, then npm run migrate:up, then npm run dev (or use auth container).
 * Execute: AUTH_BASE_URL=http://localhost:3001 npm test -- --testPathPattern=e2e
 * Skip when AUTH_BASE_URL is not set.
 */
import request from 'supertest';

const BASE_URL = process.env.AUTH_BASE_URL ?? '';

const describeE2E = BASE_URL ? describe : describe.skip;

describeE2E('Auth E2E (login, JWKS)', () => {
  it('GET /health returns 200', async () => {
    const res = await request(BASE_URL).get('/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
  });

  it('GET /.well-known/jwks.json returns 200 and keys array', async () => {
    const res = await request(BASE_URL).get('/.well-known/jwks.json');
    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('keys');
    expect(Array.isArray(res.body.keys)).toBe(true);
  });

  it('POST /auth/login with invalid credentials returns 401', async () => {
    const res = await request(BASE_URL)
      .post('/auth/login')
      .send({ email: 'nonexistent@test.com', password: 'wrong' });
    expect(res.status).toBe(401);
  });

  it('POST /auth/login with valid user returns 200 and tokens', async () => {
    const email = process.env.E2E_LOGIN_EMAIL;
    const password = process.env.E2E_LOGIN_PASSWORD;
    if (!email || !password) {
      console.warn('Skip: set E2E_LOGIN_EMAIL and E2E_LOGIN_PASSWORD for full E2E login test');
      return;
    }
    const res = await request(BASE_URL)
      .post('/auth/login')
      .send({ email, password });
    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('access_token');
    expect(res.body).toHaveProperty('refresh_token');
  });
});
