import type { Tenant } from '../types';
export declare function listTenants(): Promise<Tenant[]>;
export declare function getTenantById(id: string): Promise<Tenant | null>;
export declare function createTenant(data: {
    name: string;
    country_region?: string;
    metadata?: Record<string, unknown>;
}): Promise<Tenant>;
export declare function updateTenant(id: string, data: {
    name?: string;
    country_region?: string;
    metadata?: Record<string, unknown>;
}): Promise<Tenant | null>;
export declare function deleteTenant(id: string): Promise<boolean>;
//# sourceMappingURL=tenantRepository.d.ts.map