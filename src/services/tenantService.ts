import * as tenantRepository from '../db/tenantRepository';
import type { Tenant } from '../types';

export async function listTenants(): Promise<Tenant[]> {
  return tenantRepository.listTenants();
}

export async function getTenantById(id: string): Promise<Tenant | null> {
  return tenantRepository.getTenantById(id);
}

export async function createTenant(data: {
  name: string;
  country_region?: string;
  metadata?: Record<string, unknown>;
}): Promise<Tenant> {
  return tenantRepository.createTenant(data);
}

export async function updateTenant(
  id: string,
  data: { name?: string; country_region?: string; metadata?: Record<string, unknown> }
): Promise<Tenant | null> {
  return tenantRepository.updateTenant(id, data);
}

export async function deleteTenant(id: string): Promise<boolean> {
  return tenantRepository.deleteTenant(id);
}
