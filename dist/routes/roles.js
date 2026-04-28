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
const roleService = __importStar(require("../services/roleService"));
const requireAuth_1 = require("../middleware/requireAuth");
const asyncHandler_1 = require("../middleware/asyncHandler");
const errorHandler_1 = require("../middleware/errorHandler");
const router = (0, express_1.Router)();
router.use(requireAuth_1.requireAuth, requireAuth_1.requireAdmin);
router.get('/', (0, asyncHandler_1.asyncHandler)(async (req, res) => {
    const tenant_id = req.query.tenant_id;
    const roles = await roleService.listRoles(tenant_id);
    res.status(200).json({ roles });
}));
router.get('/:id', (0, asyncHandler_1.asyncHandler)(async (req, res) => {
    const role = await roleService.getRoleById(req.params.id);
    if (!role)
        throw new errorHandler_1.AppError(404, 'Role not found');
    res.status(200).json(role);
}));
router.post('/', (0, asyncHandler_1.asyncHandler)(async (req, res) => {
    const { name, scopes, tenant_id } = req.body ?? {};
    if (!name)
        throw new errorHandler_1.AppError(400, 'name is required');
    const role = await roleService.createRole({ name, scopes, tenant_id });
    res.status(201).json(role);
}));
router.patch('/:id', (0, asyncHandler_1.asyncHandler)(async (req, res) => {
    const { name, scopes, tenant_id } = req.body ?? {};
    const role = await roleService.updateRole(req.params.id, {
        name,
        scopes,
        tenant_id,
    });
    if (!role)
        throw new errorHandler_1.AppError(404, 'Role not found');
    res.status(200).json(role);
}));
exports.default = router;
//# sourceMappingURL=roles.js.map