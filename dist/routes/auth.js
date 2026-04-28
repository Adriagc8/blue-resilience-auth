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
const express_1 = require("express");
const authService = __importStar(require("../services/authService"));
const jwtService = __importStar(require("../services/jwtService"));
const lockoutService = __importStar(require("../services/lockoutService"));
const errorHandler_1 = require("../middleware/errorHandler");
const rateLimit_1 = require("../middleware/rateLimit");
const asyncHandler_1 = require("../middleware/asyncHandler");
const router = (0, express_1.Router)();
router.post('/login', rateLimit_1.rateLimit, (0, asyncHandler_1.asyncHandler)(async (req, res) => {
    const { email, password, tenant_id: tenantId } = req.body ?? {};
    if (!email || !password) {
        throw new errorHandler_1.AppError(400, 'email and password are required');
    }
    const locked = await lockoutService.isLockedOut(email, tenantId);
    if (locked) {
        res.setHeader('Retry-After', String(lockoutService.getLockoutTtlSeconds()));
        res.status(429).json({
            error: 'Account temporarily locked due to too many failed attempts. Try again later.',
            code: 'LOCKOUT',
        });
        return;
    }
    try {
        const result = await authService.login(email, password, tenantId, req.ip);
        await lockoutService.clearFailedAttempts(email, tenantId);
        res.status(200).json({
            access_token: result.access_token,
            refresh_token: result.refresh_token,
        });
    }
    catch (err) {
        const e = err;
        if (e.statusCode === 401) {
            await lockoutService.recordFailedAttempt(email, tenantId);
            throw new errorHandler_1.AppError(401, e.message ?? 'Invalid credentials');
        }
        throw err;
    }
}));
router.post('/refresh', (0, asyncHandler_1.asyncHandler)(async (req, res) => {
    const refresh_token = req.body?.refresh_token ?? req.body?.refreshToken;
    if (!refresh_token) {
        throw new errorHandler_1.AppError(400, 'refresh_token is required');
    }
    try {
        const result = await authService.refresh(refresh_token);
        res.status(200).json({
            access_token: result.access_token,
            ...(result.refresh_token && { refresh_token: result.refresh_token }),
        });
    }
    catch (err) {
        const e = err;
        if (e.statusCode === 401)
            throw new errorHandler_1.AppError(401, e.message ?? 'Invalid or expired refresh token');
        throw err;
    }
}));
router.post('/logout', (0, asyncHandler_1.asyncHandler)(async (req, res) => {
    const refresh_token = req.body?.refresh_token ?? req.body?.refreshToken;
    if (!refresh_token) {
        throw new errorHandler_1.AppError(400, 'refresh_token is required');
    }
    await authService.logout(refresh_token);
    res.status(204).send();
}));
router.get('/jwks', (_req, res) => {
    res.status(200).json(jwtService.getJwksJson());
});
exports.default = router;
//# sourceMappingURL=auth.js.map