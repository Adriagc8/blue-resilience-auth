import { Router, Request, Response } from 'express';
import * as roleService from '../services/roleService';
import { requireAuth, requireAdmin } from '../middleware/requireAuth';
import { asyncHandler } from '../middleware/asyncHandler';
import { AppError } from '../middleware/errorHandler';

const router = Router();

router.use(requireAuth, requireAdmin);

router.get('/', asyncHandler(async (req: Request, res: Response) => {
  const tenant_id = req.query.tenant_id as string | undefined;
  const roles = await roleService.listRoles(tenant_id);
  res.status(200).json({ roles });
}));

router.get('/:id', asyncHandler(async (req: Request, res: Response) => {
  const role = await roleService.getRoleById(req.params.id);
  if (!role) throw new AppError(404, 'Role not found');
  res.status(200).json(role);
}));

router.post('/', asyncHandler(async (req: Request, res: Response) => {
  const { name, scopes, tenant_id } = req.body ?? {};
  if (!name) throw new AppError(400, 'name is required');
  const role = await roleService.createRole({ name, scopes, tenant_id });
  res.status(201).json(role);
}));

router.patch('/:id', asyncHandler(async (req: Request, res: Response) => {
  const { name, scopes, tenant_id } = req.body ?? {};
  const role = await roleService.updateRole(req.params.id, {
    name,
    scopes,
    tenant_id,
  });
  if (!role) throw new AppError(404, 'Role not found');
  res.status(200).json(role);
}));

export default router;
