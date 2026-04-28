import type { User } from '../types';
export declare function findUserById(id: string): Promise<User | null>;
export declare function findUserByEmail(email: string, tenantId?: string): Promise<User | null>;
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
//# sourceMappingURL=userService.d.ts.map