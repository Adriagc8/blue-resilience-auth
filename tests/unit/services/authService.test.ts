/**
 * Unit tests for authService (real implementation with mocked deps).
 * Improves coverage of authService without mocking the module.
 */
import * as authService from '../../../src/services/authService';
import * as jwtService from '../../../src/services/jwtService';
import type { User } from '../../../src/types';

const mockUser: User = {
  id: 'user-1',
  tenant_id: 'tenant-1',
  email: 'auth-service@test.com',
  active: true,
  regions_allowed: ['r1'],
  datasets_allowed: ['d1'],
  roles: ['viewer'],
  scopes: ['read'],
};

const defaultDeps: authService.AuthServiceDeps = {
  findUserByEmail: jest.fn(),
  findUserById: jest.fn(),
  verifyPassword: jest.fn(),
  saveRefreshToken: jest.fn(),
  findRefreshToken: jest.fn(),
  revokeRefreshToken: jest.fn(),
  hashToken: (t: string) => Buffer.from(t).toString('base64').slice(0, 64),
  insertAuditLog: jest.fn(),
};

beforeEach(() => {
  authService.setAuthServiceDeps({ ...defaultDeps });
});

describe('authService.login', () => {
  it('throws 401 when user not found', async () => {
    authService.setAuthServiceDeps({
      ...defaultDeps,
      findUserByEmail: async () => null,
    });
    await expect(authService.login('nobody@test.com', 'pass')).rejects.toMatchObject({
      message: 'Invalid credentials',
      statusCode: 401,
    });
  });

  it('throws 401 when password is invalid', async () => {
    authService.setAuthServiceDeps({
      ...defaultDeps,
      findUserByEmail: async () => mockUser,
      verifyPassword: async () => false,
    });
    await expect(authService.login(mockUser.email, 'wrong')).rejects.toMatchObject({
      message: 'Invalid credentials',
      statusCode: 401,
    });
  });

  it('returns tokens when credentials are valid', async () => {
    authService.setAuthServiceDeps({
      ...defaultDeps,
      findUserByEmail: async () => mockUser,
      verifyPassword: async () => true,
      saveRefreshToken: jest.fn().mockResolvedValue(undefined),
      insertAuditLog: jest.fn().mockResolvedValue(undefined),
    });
    const result = await authService.login(mockUser.email, 'secret');
    expect(result).toHaveProperty('access_token');
    expect(result).toHaveProperty('refresh_token');
    expect(result.user).toMatchObject({ id: mockUser.id, email: mockUser.email });
  });
});

describe('authService.refresh', () => {
  it('throws 401 when stored token is missing or revoked', async () => {
    const validRefreshToken = jwtService.signRefreshToken(mockUser.id);
    authService.setAuthServiceDeps({
      ...defaultDeps,
      findRefreshToken: async () => null,
    });
    await expect(authService.refresh(validRefreshToken)).rejects.toMatchObject({
      statusCode: 401,
    });
  });

  it('returns access_token when refresh token is valid', async () => {
    const validRefreshToken = jwtService.signRefreshToken(mockUser.id);
    authService.setAuthServiceDeps({
      ...defaultDeps,
      findRefreshToken: async () => ({
        userId: mockUser.id,
        revokedAt: null,
        expiresAt: new Date(Date.now() + 86400000),
      }),
      findUserById: async () => mockUser,
    });
    const result = await authService.refresh(validRefreshToken);
    expect(result).toHaveProperty('access_token');
  });
});

describe('authService.logout', () => {
  it('calls revokeRefreshToken', async () => {
    const revokeRefreshToken = jest.fn().mockResolvedValue(undefined);
    authService.setAuthServiceDeps({
      ...defaultDeps,
      revokeRefreshToken,
    });
    await authService.logout('some-refresh-token');
    expect(revokeRefreshToken).toHaveBeenCalled();
  });
});
