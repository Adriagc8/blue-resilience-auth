export interface Tenant {
    id: string;
    name: string;
    country_region: string | null;
    metadata: Record<string, unknown>;
    created_at: Date;
    updated_at: Date;
}
export interface Role {
    id: string;
    name: string;
    scopes: string[];
    tenant_id: string | null;
    created_at: Date;
    updated_at: Date;
}
export interface User {
    id: string;
    tenant_id: string;
    email: string;
    active: boolean;
    regions_allowed: string[];
    datasets_allowed: string[];
    roles: string[];
    scopes: string[];
}
export interface LoginResult {
    user: User;
    access_token: string;
    refresh_token: string;
}
export interface RefreshResult {
    access_token: string;
    refresh_token?: string;
}
export interface JwtPayload {
    sub: string;
    tenant_id: string;
    roles: string[];
    scopes: string[];
    regions_allowed: string[];
    datasets_allowed: string[];
    exp: number;
    iat: number;
    iss?: string;
    aud?: string;
}
//# sourceMappingURL=types.d.ts.map