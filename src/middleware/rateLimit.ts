import { Request, Response, NextFunction } from 'express';
import * as rateLimitService from '../services/rateLimitService';

export async function rateLimit(req: Request, res: Response, next: NextFunction): Promise<void> {
  const ip = req.ip ?? req.socket?.remoteAddress ?? 'unknown';
  const { allowed, retryAfter } = await rateLimitService.checkRateLimit(ip);
  if (!allowed) {
    if (retryAfter != null) res.setHeader('Retry-After', String(retryAfter));
    res.status(429).json({
      error: 'Too many login attempts. Please try again later.',
      code: 'RATE_LIMIT',
    });
    return;
  }
  next();
}
