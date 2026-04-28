import app from './app';
import { env } from './config/env';
import { setAuthServiceDeps } from './services/authService';
import * as authRepository from './db/authRepository';

setAuthServiceDeps({
  findUserByEmail: authRepository.findUserByEmail,
  findUserById: authRepository.findUserById,
  verifyPassword: authRepository.verifyPassword,
  saveRefreshToken: authRepository.saveRefreshToken,
  findRefreshToken: authRepository.findRefreshToken,
  revokeRefreshToken: authRepository.revokeRefreshToken,
  hashToken: authRepository.hashToken,
  insertAuditLog: authRepository.insertAuditLog,
});

const server = app.listen(env.PORT, () => {
  console.log(`Auth service listening on port ${env.PORT}`);
});

export default server;
