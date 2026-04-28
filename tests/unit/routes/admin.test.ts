import request from 'supertest';
import * as jwtService from '../../../src/services/jwtService';
import type { User } from '../../../src/types';
import app from '../../../src/app';

jest.mock('../../../src/services/tenantService', () => ({
  listTenants: jest.fn().mockResolvedValue([]),
  getTenantById: jest.fn(),
  createTenant: jest.fn(),
  updateTenant: jest.fn(),
  deleteTenant: jest.fn(),
}));

const adminUser: User = {
  id: 'admin-id',
  tenant_id: 'tenant-1',
  email: 'admin@test.com',
  active: true,
  regions_allowed: [],
  datasets_allowed: [],
  roles: ['admin'],
  scopes: ['read', 'write'],
};

const nonAdminUser: User = {
  id: 'user-id',
  tenant_id: 'tenant-1',
  email: 'user@test.com',
  active: true,
  regions_allowed: [],
  datasets_allowed: [],
  roles: ['viewer'],
  scopes: ['read'],
};

describe('Admin routes require auth and admin role', () => {
  it('GET /tenants without token returns 401', async () => {
    const res = await request(app).get('/tenants');
    expect(res.status).toBe(401);
  });

  it('GET /tenants with non-admin token returns 403', async () => {
    const token = jwtService.signAccessToken(nonAdminUser);
    const res = await request(app)
      .get('/tenants')
      .set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(403);
  });

  it('GET /tenants with admin token returns 200', async () => {
    const token = jwtService.signAccessToken(adminUser);
    const res = await request(app)
      .get('/tenants')
      .set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('tenants');
  });
});
