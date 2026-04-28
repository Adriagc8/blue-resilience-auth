import type { User, LoginResult, RefreshResult } from '../types';
export interface AuthServiceDeps {
    findUserByEmail: (email: string, tenantId?: string) => Promise<User | null>;
    findUserById: (id: string) => Promise<User | null>;
    verifyPassword: (user: User, password: string) => Promise<boolean>;
    saveRefreshToken: (userId: string, tokenHash: string, expiresAt: Date) => Promise<void>;
    findRefreshToken: (tokenHash: string) => Promise<{
        userId: string;
        revokedAt: Date | null;
        expiresAt: Date;
    } | null>;
    revokeRefreshToken: (tokenHash: string) => Promise<void>;
    hashToken: (token: string) => string;
    insertAuditLog: (userId: string | null, action: string, details: Record<string, unknown>, ip?: string) => Promise<void>;
}
export declare function setAuthServiceDeps(d: AuthServiceDeps): void;
export declare function login(email: string, password: string, tenantId?: string, ip?: string): Promise<LoginResult>;
export declare function refresh(refreshToken: string): Promise<RefreshResult>;
export declare function logout(refreshToken: string): Promise<void>;
//# sourceMappingURL=authService.d.ts.map