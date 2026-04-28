import { Request, Response, NextFunction } from 'express';
import { AppError } from './errorHandler';
import * as jwtService from '../services/jwtService';
import type { JwtPayload } from '../types';

declare global {
  namespace Express {
    interface Request {
      user?: JwtPayload;
    }
  }
}

export function requireAuth(req: Request, _res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization;
  const token = authHeader?.startsWith('Bearer ') ? authHeader.slice(7) : undefined;
  if (!token) {
    throw new AppError(401, 'Missing or invalid Authorization header');
  }
  try {
    req.user = jwtService.verifyAccessToken(token);
    next();
  } catch {
    throw new AppError(401, 'Invalid or expired token');
  }
}

const ADMIN_ROLE = 'admin';
const ADMIN_SCOPE = 'admin';

export function requireAdmin(req: Request, _res: Response, next: NextFunction): void {
  if (!req.user) {
    throw new AppError(401, 'Authentication required');
  }
  const isAdmin =
    req.user.roles?.includes(ADMIN_ROLE) || req.user.scopes?.includes(ADMIN_SCOPE);
  if (!isAdmin) {
    throw new AppError(403, 'Admin role or scope required');
  }
  next();
}
