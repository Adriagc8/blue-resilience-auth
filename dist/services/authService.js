"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.setAuthServiceDeps = setAuthServiceDeps;
exports.login = login;
exports.refresh = refresh;
exports.logout = logout;
const jwtService = __importStar(require("./jwtService"));
let deps = null;
function setAuthServiceDeps(d) {
    deps = d;
}
async function login(email, password, tenantId, ip) {
    if (!deps)
        throw new Error('AuthService not initialized');
    const user = await deps.findUserByEmail(email, tenantId);
    if (!user || !user.active) {
        await deps.insertAuditLog(null, 'login_failure', { email, reason: 'user_not_found_or_inactive' }, ip);
        throw Object.assign(new Error('Invalid credentials'), { statusCode: 401 });
    }
    const valid = await deps.verifyPassword(user, password);
    if (!valid) {
        await deps.insertAuditLog(user.id, 'login_failure', { email, reason: 'invalid_password' }, ip);
        throw Object.assign(new Error('Invalid credentials'), { statusCode: 401 });
    }
    const access_token = jwtService.signAccessToken(user);
    const refresh_token = jwtService.signRefreshToken(user.id);
    const tokenHash = deps.hashToken(refresh_token);
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
    await deps.saveRefreshToken(user.id, tokenHash, expiresAt);
    await deps.insertAuditLog(user.id, 'login_success', { email }, ip);
    return { user, access_token, refresh_token };
}
async function refresh(refreshToken) {
    if (!deps)
        throw new Error('AuthService not initialized');
    jwtService.verifyRefreshToken(refreshToken);
    const tokenHash = deps.hashToken(refreshToken);
    const stored = await deps.findRefreshToken(tokenHash);
    if (!stored || stored.revokedAt || new Date() > stored.expiresAt) {
        throw Object.assign(new Error('Invalid or expired refresh token'), { statusCode: 401 });
    }
    const user = await deps.findUserById(stored.userId);
    if (!user || !user.active) {
        throw Object.assign(new Error('User not found or inactive'), { statusCode: 401 });
    }
    const access_token = jwtService.signAccessToken(user);
    return { access_token };
}
async function logout(refreshToken) {
    if (!deps)
        throw new Error('AuthService not initialized');
    const tokenHash = deps.hashToken(refreshToken);
    await deps.revokeRefreshToken(tokenHash);
}
//# sourceMappingURL=authService.js.map