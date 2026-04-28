import dotenv from 'dotenv';

dotenv.config();

export const env = {
  NODE_ENV: process.env.NODE_ENV ?? 'development',
  PORT: parseInt(process.env.PORT ?? '3001', 10),
  DATABASE_URL: process.env.DATABASE_URL ?? 'postgres://postgres:postgres@localhost:5432/auth',
  REDIS_URL: process.env.REDIS_URL ?? 'redis://localhost:6379',
  JWT_ISSUER: process.env.JWT_ISSUER ?? 'blue-resilience-auth',
  JWT_AUDIENCE: process.env.JWT_AUDIENCE ?? 'blue-resilience-api',
  JWT_ACCESS_EXPIRES_IN: process.env.JWT_ACCESS_EXPIRES_IN ?? '15m',
  JWT_REFRESH_EXPIRES_IN: process.env.JWT_REFRESH_EXPIRES_IN ?? '7d',
  JWT_PRIVATE_KEY_PATH: process.env.JWT_PRIVATE_KEY_PATH,
  JWT_PUBLIC_KEY_PATH: process.env.JWT_PUBLIC_KEY_PATH,
  REDIS_RATE_LIMIT_WINDOW_SEC: parseInt(process.env.REDIS_RATE_LIMIT_WINDOW_SEC ?? '60', 10),
  REDIS_RATE_LIMIT_MAX: parseInt(process.env.REDIS_RATE_LIMIT_MAX ?? '10', 10),
  REDIS_LOCKOUT_TTL_SEC: parseInt(process.env.REDIS_LOCKOUT_TTL_SEC ?? '900', 10),
  REDIS_LOCKOUT_FAILED_ATTEMPTS: parseInt(process.env.REDIS_LOCKOUT_FAILED_ATTEMPTS ?? '5', 10),
} as const;
