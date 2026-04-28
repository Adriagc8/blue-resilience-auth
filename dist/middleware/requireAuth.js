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
exports.requireAuth = requireAuth;
exports.requireAdmin = requireAdmin;
const errorHandler_1 = require("./errorHandler");
const jwtService = __importStar(require("../services/jwtService"));
function requireAuth(req, _res, next) {
    const authHeader = req.headers.authorization;
    const token = authHeader?.startsWith('Bearer ') ? authHeader.slice(7) : undefined;
    if (!token) {
        throw new errorHandler_1.AppError(401, 'Missing or invalid Authorization header');
    }
    try {
        req.user = jwtService.verifyAccessToken(token);
        next();
    }
    catch {
        throw new errorHandler_1.AppError(401, 'Invalid or expired token');
    }
}
const ADMIN_ROLE = 'admin';
const ADMIN_SCOPE = 'admin';
function requireAdmin(req, _res, next) {
    if (!req.user) {
        throw new errorHandler_1.AppError(401, 'Authentication required');
    }
    const isAdmin = req.user.roles?.includes(ADMIN_ROLE) || req.user.scopes?.includes(ADMIN_SCOPE);
    if (!isAdmin) {
        throw new errorHandler_1.AppError(403, 'Admin role or scope required');
    }
    next();
}
//# sourceMappingURL=requireAuth.js.map