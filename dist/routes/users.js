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
const userService = __importStar(require("../services/userService"));
const requireAuth_1 = require("../middleware/requireAuth");
const asyncHandler_1 = require("../middleware/asyncHandler");
const errorHandler_1 = require("../middleware/errorHandler");
const router = (0, express_1.Router)();
router.use(requireAuth_1.requireAuth, requireAuth_1.requireAdmin);
router.get('/', (0, asyncHandler_1.asyncHandler)(async (req, res) => {
    const tenant_id = req.query.tenant_id;
    const users = await userService.listUsers(tenant_id);
    res.status(200).json({ users });
}));
router.get('/:id', (0, asyncHandler_1.asyncHandler)(async (req, res) => {
    const user = await userService.findUserById(req.params.id);
    if (!user)
        throw new errorHandler_1.AppError(404, 'User not found');
    const { ...rest } = user;
    res.status(200).json(rest);
}));
router.post('/', (0, asyncHandler_1.asyncHandler)(async (req, res) => {
    const { tenant_id, email, password, active, regions_allowed, datasets_allowed, role_ids } = req.body ?? {};
    if (!tenant_id || !email || !password) {
        throw new errorHandler_1.AppError(400, 'tenant_id, email and password are required');
    }
    const user = await userService.createUser({
        tenant_id,
        email,
        password,
        active,
        regions_allowed,
        datasets_allowed,
        role_ids,
    });
    const { ...rest } = user;
    res.status(201).json(rest);
}));
router.patch('/:id', (0, asyncHandler_1.asyncHandler)(async (req, res) => {
    const { email, password, active, regions_allowed, datasets_allowed, role_ids } = req.body ?? {};
    const user = await userService.updateUser(req.params.id, {
        email,
        password,
        active,
        regions_allowed,
        datasets_allowed,
        role_ids,
    });
    if (!user)
        throw new errorHandler_1.AppError(404, 'User not found');
    const { ...rest } = user;
    res.status(200).json(rest);
}));
router.delete('/:id', (0, asyncHandler_1.asyncHandler)(async (req, res) => {
    const deleted = await userService.deleteUser(req.params.id);
    if (!deleted)
        throw new errorHandler_1.AppError(404, 'User not found');
    res.status(204).send();
}));
exports.default = router;
//# sourceMappingURL=users.js.map