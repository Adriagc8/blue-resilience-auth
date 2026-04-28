export declare function isLockedOut(email: string, tenantId?: string): Promise<boolean>;
export declare function recordFailedAttempt(email: string, tenantId?: string): Promise<void>;
export declare function clearFailedAttempts(email: string, tenantId?: string): Promise<void>;
export declare function getLockoutTtlSeconds(): number;
//# sourceMappingURL=lockoutService.d.ts.map