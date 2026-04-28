import request from 'supertest';
import express from 'express';
import authRoutes from '../../../src/routes/auth';
import { errorHandler } from '../../../src/middleware/errorHandler';
import * as authService from '../../../src/services/authService';
import * as jwtService from '../../../src/services/jwtService';

jest.mock('../../../src/services/authService');
jest.mock('../../../src/services/jwtService');
jest.mock('../../../src/redis', () => ({ getRedis: () => null }));

const app = express();
app.use(express.json());
app.use('/auth', authRoutes);
app.use(errorHandler);

describe('POST /auth/login', () => {
  it('with valid credentials (mocked) returns 200 and access_token, refresh_token', async () => {
    (authService.login as jest.Mock).mockResolvedValueOnce({
      access_token: 'mock-access-token',
      refresh_token: 'mock-refresh-token',
    });

    const res = await request(app)
      .post('/auth/login')
      .send({ email: 'user@test.com', password: 'secret' });

    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('access_token', 'mock-access-token');
    expect(res.body).toHaveProperty('refresh_token', 'mock-refresh-token');
    expect(authService.login).toHaveBeenCalledWith('user@test.com', 'secret', undefined, expect.any(String));
  });

  it('with invalid credentials (mocked) returns 401', async () => {
    (authService.login as jest.Mock).mockRejectedValueOnce(
      Object.assign(new Error('Invalid credentials'), { statusCode: 401 })
    );

    const res = await request(app)
      .post('/auth/login')
      .send({ email: 'bad@test.com', password: 'wrong' });

    expect(res.status).toBe(401);
    expect(res.body.error).toBeDefined();
  });
});

describe('POST /auth/refresh', () => {
  it('with valid refresh_token (mocked) returns 200 and new access_token', async () => {
    (authService.refresh as jest.Mock).mockResolvedValueOnce({
      access_token: 'new-access-token',
    });

    const res = await request(app)
      .post('/auth/refresh')
      .send({ refresh_token: 'valid-refresh-token' });

    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('access_token', 'new-access-token');
    expect(authService.refresh).toHaveBeenCalledWith('valid-refresh-token');
  });

  it('with invalid or expired refresh_token returns 401', async () => {
    (authService.refresh as jest.Mock).mockRejectedValueOnce(
      Object.assign(new Error('Invalid or expired refresh token'), { statusCode: 401 })
    );

    const res = await request(app)
      .post('/auth/refresh')
      .send({ refresh_token: 'invalid-token' });

    expect(res.status).toBe(401);
    expect(res.body.error).toBeDefined();
  });
});

describe('POST /auth/logout', () => {
  it('with valid token returns 204 and invalidates refresh in mock', async () => {
    (authService.logout as jest.Mock).mockResolvedValueOnce(undefined);

    const res = await request(app)
      .post('/auth/logout')
      .send({ refresh_token: 'token-to-revoke' });

    expect(res.status).toBe(204);
    expect(authService.logout).toHaveBeenCalledWith('token-to-revoke');
  });
});
