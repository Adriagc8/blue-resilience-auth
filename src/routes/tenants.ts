import { Router, Request, Response } from 'express';
import * as tenantService from '../services/tenantService';
import { requireAuth, requireAdmin } from '../middleware/requireAuth';
import { asyncHandler } from '../middleware/asyncHandler';
import { AppError } from '../middleware/errorHandler';

const router = Router();

router.use(requireAuth, requireAdmin);

router.get('/', asyncHandler(async (_req: Request, res: Response) => {
  const tenants = await tenantService.listTenants();
  res.status(200).json({ tenants });
}));

router.get('/:id', asyncHandler(async (req: Request, res: Response) => {
  const tenant = await tenantService.getTenantById(req.params.id);
  if (!tenant) throw new AppError(404, 'Tenant not found');
  res.status(200).json(tenant);
}));

router.post('/', asyncHandler(async (req: Request, res: Response) => {
  const { name, country_region, metadata } = req.body ?? {};
  if (!name) throw new AppError(400, 'name is required');
  const tenant = await tenantService.createTenant({
    name,
    country_region,
    metadata,
  });
  res.status(201).json(tenant);
}));

router.patch('/:id', asyncHandler(async (req: Request, res: Response) => {
  const { name, country_region, metadata } = req.body ?? {};
  const tenant = await tenantService.updateTenant(req.params.id, {
    name,
    country_region,
    metadata,
  });
  if (!tenant) throw new AppError(404, 'Tenant not found');
  res.status(200).json(tenant);
}));

router.delete('/:id', asyncHandler(async (req: Request, res: Response) => {
  const deleted = await tenantService.deleteTenant(req.params.id);
  if (!deleted) throw new AppError(404, 'Tenant not found');
  res.status(204).send();
}));

export default router;
