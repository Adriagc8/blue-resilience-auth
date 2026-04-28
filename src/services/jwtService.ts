import jwt from 'jsonwebtoken';
import { getPrivateKey, getPublicKey, getJwks } from '../crypto/keys';
import { env } from '../config/env';
import type { JwtPayload, User } from '../types';

const KEY_ID = 'default';

export function signAccessToken(user: User): string {
  const payload: Omit<JwtPayload, 'exp' | 'iat'> = {
    sub: user.id,
    tenant_id: user.tenant_id,
    roles: user.roles,
    scopes: user.scopes,
    regions_allowed: user.regions_allowed,
    datasets_allowed: user.datasets_allowed,
  };
  return jwt.sign(payload, getPrivateKey() as jwt.Secret, {
    algorithm: 'RS256',
    expiresIn: env.JWT_ACCESS_EXPIRES_IN,
    issuer: env.JWT_ISSUER,
    audience: env.JWT_AUDIENCE,
    keyid: KEY_ID,
  } as jwt.SignOptions);
}

export function signRefreshToken(userId: string): string {
  return jwt.sign(
    { sub: userId },
    getPrivateKey() as jwt.Secret,
    {
      algorithm: 'RS256',
      expiresIn: env.JWT_REFRESH_EXPIRES_IN,
      issuer: env.JWT_ISSUER,
      audience: env.JWT_AUDIENCE,
      keyid: KEY_ID,
    } as jwt.SignOptions
  );
}

export function verifyAccessToken(token: string): JwtPayload {
  return jwt.verify(token, getPublicKey(), {
    algorithms: ['RS256'],
    issuer: env.JWT_ISSUER,
    audience: env.JWT_AUDIENCE,
  }) as JwtPayload;
}

export function verifyRefreshToken(token: string): { sub: string } {
  return jwt.verify(token, getPublicKey(), {
    algorithms: ['RS256'],
    issuer: env.JWT_ISSUER,
    audience: env.JWT_AUDIENCE,
  }) as { sub: string };
}

export function getJwksJson(): ReturnType<typeof getJwks> {
  return getJwks();
}
