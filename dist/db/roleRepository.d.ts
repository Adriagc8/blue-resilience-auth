import type { Role } from '../types';
export declare function listRoles(tenantId?: string): Promise<Role[]>;
export declare function getRoleById(id: string): Promise<Role | null>;
export declare function createRole(data: {
    name: string;
    scopes?: string[];
    tenant_id?: string;
}): Promise<Role>;
export declare function updateRole(id: string, data: {
    name?: string;
    scopes?: string[];
    tenant_id?: string | null;
}): Promise<Role | null>;
//# sourceMappingURL=roleRepository.d.ts.map