import { Router, Request, Response } from 'express';
import * as authService from '../services/authService';
import * as jwtService from '../services/jwtService';
import * as lockoutService from '../services/lockoutService';
import { AppError } from '../middleware/errorHandler';
import { rateLimit } from '../middleware/rateLimit';
import { asyncHandler } from '../middleware/asyncHandler';

const router = Router();

router.post('/login', rateLimit, asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const { email, password, tenant_id: tenantId } = req.body ?? {};
  if (!email || !password) {
    throw new AppError(400, 'email and password are required');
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
  } catch (err) {
    const e = err as Error & { statusCode?: number };
    if (e.statusCode === 401) {
      await lockoutService.recordFailedAttempt(email, tenantId);
      throw new AppError(401, e.message ?? 'Invalid credentials');
    }
    throw err;
  }
}));

router.post('/refresh', asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const refresh_token = req.body?.refresh_token ?? req.body?.refreshToken;
  if (!refresh_token) {
    throw new AppError(400, 'refresh_token is required');
  }
  try {
    const result = await authService.refresh(refresh_token);
    res.status(200).json({
      access_token: result.access_token,
      ...(result.refresh_token && { refresh_token: result.refresh_token }),
    });
  } catch (err) {
    const e = err as Error & { statusCode?: number };
    if (e.statusCode === 401) throw new AppError(401, e.message ?? 'Invalid or expired refresh token');
    throw err;
  }
}));

router.post('/logout', asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const refresh_token = req.body?.refresh_token ?? req.body?.refreshToken;
  if (!refresh_token) {
    throw new AppError(400, 'refresh_token is required');
  }
  await authService.logout(refresh_token);
  res.status(204).send();
}));

router.get('/jwks', (_req: Request, res: Response): void => {
  res.status(200).json(jwtService.getJwksJson());
});

export default router;
