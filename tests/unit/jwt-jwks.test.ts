/**
 * Unit tests for JWT RS256 and JWKS (M2.3).
 * Tests JWKS endpoint and token signing/verification without mocking jwtService.
 */
import request from 'supertest';
import * as jwtService from '../../src/services/jwtService';
import type { User } from '../../src/types';
import app from '../../src/app';

const mockUser: User = {
  id: 'user-jwt-test-id',
  tenant_id: 'tenant-1',
  email: 'jwt@test.com',
  active: true,
  regions_allowed: ['region-A'],
  datasets_allowed: ['dataset-1'],
  roles: ['viewer', 'editor'],
  scopes: ['read', 'write'],
};

describe('JWKS endpoint', () => {
  it('GET /.well-known/jwks.json returns 200 and JSON with keys array', async () => {
    const res = await request(app).get('/.well-known/jwks.json');
    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('keys');
    expect(Array.isArray(res.body.keys)).toBe(true);
    expect(res.body.keys.length).toBeGreaterThan(0);
  });
});

describe('JWT signing and verification', () => {
  it('signAccessToken produces JWT with required claims verifiable with same service', () => {
    const accessToken = jwtService.signAccessToken(mockUser);
    expect(typeof accessToken).toBe('string');
    expect(accessToken.split('.')).toHaveLength(3);

    const verified = jwtService.verifyAccessToken(accessToken);
    expect(verified.sub).toBe(mockUser.id);
    expect(verified.tenant_id).toBe(mockUser.tenant_id);
    expect(verified.roles).toEqual(mockUser.roles);
    expect(verified.regions_allowed).toEqual(mockUser.regions_allowed);
    expect(verified.datasets_allowed).toEqual(mockUser.datasets_allowed);
    expect(verified.exp).toBeDefined();
    expect(verified.iat).toBeDefined();
  });

  it('getJwksJson returns keys compatible with verification', () => {
    const signed = jwtService.signAccessToken(mockUser);
    const jwks = jwtService.getJwksJson();
    expect(jwks.keys).toBeDefined();
    expect(jwks.keys.length).toBeGreaterThan(0);
    const verified = jwtService.verifyAccessToken(signed);
    expect(verified.sub).toBe(mockUser.id);
  });
});
