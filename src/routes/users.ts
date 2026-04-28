import { Router, Request, Response } from 'express';
import * as userService from '../services/userService';
import { requireAuth, requireAdmin } from '../middleware/requireAuth';
import { asyncHandler } from '../middleware/asyncHandler';
import { AppError } from '../middleware/errorHandler';

const router = Router();

router.use(requireAuth, requireAdmin);

router.get('/', asyncHandler(async (req: Request, res: Response) => {
  const tenant_id = req.query.tenant_id as string | undefined;
  const users = await userService.listUsers(tenant_id);
  res.status(200).json({ users });
}));

router.get('/:id', asyncHandler(async (req: Request, res: Response) => {
  const user = await userService.findUserById(req.params.id);
  if (!user) throw new AppError(404, 'User not found');
  const { ...rest } = user;
  res.status(200).json(rest);
}));

router.post('/', asyncHandler(async (req: Request, res: Response) => {
  const { tenant_id, email, password, active, regions_allowed, datasets_allowed, role_ids } = req.body ?? {};
  if (!tenant_id || !email || !password) {
    throw new AppError(400, 'tenant_id, email and password are required');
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

router.patch('/:id', asyncHandler(async (req: Request, res: Response) => {
  const { email, password, active, regions_allowed, datasets_allowed, role_ids } = req.body ?? {};
  const user = await userService.updateUser(req.params.id, {
    email,
    password,
    active,
    regions_allowed,
    datasets_allowed,
    role_ids,
  });
  if (!user) throw new AppError(404, 'User not found');
  const { ...rest } = user;
  res.status(200).json(rest);
}));

router.delete('/:id', asyncHandler(async (req: Request, res: Response) => {
  const deleted = await userService.deleteUser(req.params.id);
  if (!deleted) throw new AppError(404, 'User not found');
  res.status(204).send();
}));

export default router;
