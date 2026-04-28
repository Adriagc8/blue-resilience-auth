import * as userRepository from '../db/userRepository';
import type { User } from '../types';

export async function findUserById(id: string): Promise<User | null> {
  return userRepository.findUserById(id);
}

export async function findUserByEmail(email: string, tenantId?: string): Promise<User | null> {
  return userRepository.findUserByEmail(email, tenantId);
}

export async function listUsers(tenantId?: string): Promise<User[]> {
  return userRepository.listUsers(tenantId);
}

export async function createUser(data: {
  tenant_id: string;
  email: string;
  password: string;
  active?: boolean;
  regions_allowed?: string[];
  datasets_allowed?: string[];
  role_ids?: string[];
}): Promise<User> {
  return userRepository.createUser(data);
}

export async function updateUser(
  id: string,
  data: {
    email?: string;
    password?: string;
    active?: boolean;
    regions_allowed?: string[];
    datasets_allowed?: string[];
    role_ids?: string[];
  }
): Promise<User | null> {
  return userRepository.updateUser(id, data);
}

export async function deleteUser(id: string): Promise<boolean> {
  return userRepository.deleteUser(id);
}
