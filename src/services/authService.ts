import type { User, LoginResult, RefreshResult } from '../types';
import * as jwtService from './jwtService';

export interface AuthServiceDeps {
  findUserByEmail: (email: string, tenantId?: string) => Promise<User | null>;
  findUserById: (id: string) => Promise<User | null>;
  verifyPassword: (user: User, password: string) => Promise<boolean>;
  saveRefreshToken: (userId: string, tokenHash: string, expiresAt: Date) => Promise<void>;
  findRefreshToken: (tokenHash: string) => Promise<{ userId: string; revokedAt: Date | null; expiresAt: Date } | null>;
  revokeRefreshToken: (tokenHash: string) => Promise<void>;
  hashToken: (token: string) => string;
  insertAuditLog: (userId: string | null, action: string, details: Record<string, unknown>, ip?: string) => Promise<void>;
}

let deps: AuthServiceDeps | null = null;

export function setAuthServiceDeps(d: AuthServiceDeps): void {
  deps = d;
}

export async function login(
  email: string,
  password: string,
  tenantId?: string,
  ip?: string
): Promise<LoginResult> {
  if (!deps) throw new Error('AuthService not initialized');
  const user = await deps.findUserByEmail(email, tenantId);
  if (!user || !user.active) {
    await deps.insertAuditLog(null, 'login_failure', { email, reason: 'user_not_found_or_inactive' }, ip);
    throw Object.assign(new Error('Invalid credentials'), { statusCode: 401 });
  }
  const valid = await deps.verifyPassword(user, password);
  if (!valid) {
    await deps.insertAuditLog(user.id, 'login_failure', { email, reason: 'invalid_password' }, ip);
    throw Object.assign(new Error('Invalid credentials'), { statusCode: 401 });
  }
  const access_token = jwtService.signAccessToken(user);
  const refresh_token = jwtService.signRefreshToken(user.id);
  const tokenHash = deps.hashToken(refresh_token);
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
  await deps.saveRefreshToken(user.id, tokenHash, expiresAt);
  await deps.insertAuditLog(user.id, 'login_success', { email }, ip);
  return { user, access_token, refresh_token };
}

export async function refresh(refreshToken: string): Promise<RefreshResult> {
  if (!deps) throw new Error('AuthService not initialized');
  jwtService.verifyRefreshToken(refreshToken);
  const tokenHash = deps.hashToken(refreshToken);
  const stored = await deps.findRefreshToken(tokenHash);
  if (!stored || stored.revokedAt || new Date() > stored.expiresAt) {
    throw Object.assign(new Error('Invalid or expired refresh token'), { statusCode: 401 });
  }
  const user = await deps.findUserById(stored.userId);
  if (!user || !user.active) {
    throw Object.assign(new Error('User not found or inactive'), { statusCode: 401 });
  }
  const access_token = jwtService.signAccessToken(user);
  return { access_token };
}

export async function logout(refreshToken: string): Promise<void> {
  if (!deps) throw new Error('AuthService not initialized');
  const tokenHash = deps.hashToken(refreshToken);
  await deps.revokeRefreshToken(tokenHash);
}
