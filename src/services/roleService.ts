import * as roleRepository from '../db/roleRepository';
import type { Role } from '../types';

export async function listRoles(tenantId?: string): Promise<Role[]> {
  return roleRepository.listRoles(tenantId);
}

export async function getRoleById(id: string): Promise<Role | null> {
  return roleRepository.getRoleById(id);
}

export async function createRole(data: {
  name: string;
  scopes?: string[];
  tenant_id?: string;
}): Promise<Role> {
  return roleRepository.createRole(data);
}

export async function updateRole(
  id: string,
  data: { name?: string; scopes?: string[]; tenant_id?: string | null }
): Promise<Role | null> {
  return roleRepository.updateRole(id, data);
}
