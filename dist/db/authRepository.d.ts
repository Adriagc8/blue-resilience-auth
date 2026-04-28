import type { User } from '../types';
export declare function hashToken(token: string): string;
export declare function findUserByEmail(email: string, tenantId?: string): Promise<User | null>;
export declare function findUserById(id: string): Promise<User | null>;
export declare function verifyPassword(user: User, password: string): Promise<boolean>;
export declare function saveRefreshToken(userId: string, tokenHash: string, expiresAt: Date): Promise<void>;
export declare function findRefreshToken(tokenHash: string): Promise<{
    userId: string;
    revokedAt: Date | null;
    expiresAt: Date;
} | null>;
export declare function revokeRefreshToken(tokenHash: string): Promise<void>;
export declare function insertAuditLog(userId: string | null, action: string, details: Record<string, unknown>, ip?: string): Promise<void>;
//# sourceMappingURL=authRepository.d.ts.map