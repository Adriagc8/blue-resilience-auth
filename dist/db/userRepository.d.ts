import type { User } from '../types';
export { findUserById, findUserByEmail } from './authRepository';
export declare function listUsers(tenantId?: string): Promise<User[]>;
export declare function createUser(data: {
    tenant_id: string;
    email: string;
    password: string;
    active?: boolean;
    regions_allowed?: string[];
    datasets_allowed?: string[];
    role_ids?: string[];
}): Promise<User>;
export declare function updateUser(id: string, data: {
    email?: string;
    password?: string;
    active?: boolean;
    regions_allowed?: string[];
    datasets_allowed?: string[];
    role_ids?: string[];
}): Promise<User | null>;
export declare function deleteUser(id: string): Promise<boolean>;
//# sourceMappingURL=userRepository.d.ts.map