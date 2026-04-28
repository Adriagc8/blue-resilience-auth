import { getJwks } from '../crypto/keys';
import type { JwtPayload, User } from '../types';
export declare function signAccessToken(user: User): string;
export declare function signRefreshToken(userId: string): string;
export declare function verifyAccessToken(token: string): JwtPayload;
export declare function verifyRefreshToken(token: string): {
    sub: string;
};
export declare function getJwksJson(): ReturnType<typeof getJwks>;
//# sourceMappingURL=jwtService.d.ts.map