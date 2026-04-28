import express from 'express';
import { errorHandler } from './middleware/errorHandler';
import authRoutes from './routes/auth';
import usersRoutes from './routes/users';
import tenantsRoutes from './routes/tenants';
import rolesRoutes from './routes/roles';
import * as jwtService from './services/jwtService';

const app = express();

app.use(express.json());

app.get('/health', (_req, res) => {
  res.status(200).json({ status: 'ok' });
});

app.get('/.well-known/jwks.json', (_req, res) => {
  res.status(200).json(jwtService.getJwksJson());
});

app.use('/auth', authRoutes);
app.use('/users', usersRoutes);
app.use('/tenants', tenantsRoutes);
app.use('/roles', rolesRoutes);

app.use(errorHandler);

export default app;
