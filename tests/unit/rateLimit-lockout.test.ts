/**
 * Unit tests for rate limit and lockout (M2.5).
 * Mocks Redis so no real Redis is required.
 */
import request from 'supertest';
import * as rateLimitService from '../../src/services/rateLimitService';
import * as lockoutService from '../../src/services/lockoutService';
import * as authService from '../../src/services/authService';
import app from '../../src/app';

jest.mock('../../src/redis', () => ({ getRedis: () => null }));
jest.mock('../../src/services/authService', () => ({
  login: jest.fn(),
  refresh: jest.fn(),
  logout: jest.fn(),
  setAuthServiceDeps: jest.fn(),
}));

describe('Rate limit', () => {
  beforeEach(() => {
    jest.restoreAllMocks();
  });

  it('when rate limit exceeded returns 429 with Retry-After', async () => {
    jest.spyOn(rateLimitService, 'checkRateLimit').mockResolvedValue({
      allowed: false,
      retryAfter: 60,
    });
    jest.spyOn(lockoutService, 'isLockedOut').mockResolvedValue(false);

    const res = await request(app)
      .post('/auth/login')
      .send({ email: 'u@test.com', password: 'p' });

    expect(res.status).toBe(429);
    expect(res.body.error).toContain('Too many');
    expect(res.body.code).toBe('RATE_LIMIT');
    expect(res.headers['retry-after']).toBe('60');
  });
});

describe('Lockout', () => {
  beforeEach(() => {
    jest.restoreAllMocks();
  });

  it('when account is locked out returns 429 with lockout message', async () => {
    jest.spyOn(rateLimitService, 'checkRateLimit').mockResolvedValue({ allowed: true });
    jest.spyOn(lockoutService, 'isLockedOut').mockResolvedValue(true);

    const res = await request(app)
      .post('/auth/login')
      .send({ email: 'locked@test.com', password: 'correct' });

    expect(res.status).toBe(429);
    expect(res.body.error).toContain('temporarily locked');
    expect(res.body.code).toBe('LOCKOUT');
    expect(authService.login).not.toHaveBeenCalled();
  });
});
