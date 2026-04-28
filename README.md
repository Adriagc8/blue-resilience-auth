# blue-resilience-auth

Auth Service for Blue Resilience OS. Manages **users**, **tenants**, **roles**, **permissions**, and issues **JWT** (RS256) and exposes **JWKS** so the API (M1) and UI (M16) can authenticate and authorize without calling Auth on every request.

See module documentation: [docs/modulos/M02-auth-service.md](../docs/modulos/M02-auth-service.md).

## Requirements

- **Node.js** >= 18
- **PostgreSQL** (for users, tenants, roles, refresh_tokens, audit_log)
- **Redis** (for rate limiting and lockouts; optional — if unavailable, rate limit and lockout are skipped)

### Redis configuration (rate limit and lockout)

| Variable | Default | Description |
|----------|---------|-------------|
| `REDIS_URL` | `redis://localhost:6379` | Redis connection URL |
| `REDIS_RATE_LIMIT_WINDOW_SEC` | `60` | Time window in seconds for rate limit (per IP) |
| `REDIS_RATE_LIMIT_MAX` | `10` | Max login attempts per IP in the window; above this returns 429 |
| `REDIS_LOCKOUT_FAILED_ATTEMPTS` | `5` | Failed login attempts per email (or email+tenant) before lockout |
| `REDIS_LOCKOUT_TTL_SEC` | `900` | Lockout duration in seconds (e.g. 15 minutes) |

Adjust these per environment (e.g. stricter in production).

## Scripts

- `npm run dev` — start with hot reload
- `npm run build` — compile TypeScript to `dist/`
- `npm start` — run compiled app
- `npm test` — run unit and integration tests
- `npm run migrate:up` — run database migrations

## Project structure

```
src/
├── index.ts, app.ts
├── config/       — env and config
├── middleware/   — rateLimit, errorHandler
├── routes/       — auth, users, tenants, roles
├── services/     — authService, userService, tenantService, jwtService
├── db/           — pool, migrations
└── crypto/       — RS256 keys, JWKS
```

## JWT claims (ABAC)

Access tokens are signed with **RS256**. Consumers (M1 API, M16 UI) should verify the signature using the public keys from **GET `/.well-known/jwks.json`** and enforce ABAC using these claims:

| Claim | Type | Description |
|-------|------|-------------|
| `sub` | string | User ID |
| `tenant_id` | string | Tenant ID |
| `roles` | string[] | Role names (e.g. `admin`, `viewer`) |
| `scopes` | string[] | Permission scopes (e.g. `read`, `write`) |
| `regions_allowed` | string[] | Regions the user can access |
| `datasets_allowed` | string[] | Datasets the user can access |
| `exp` | number | Expiration (Unix timestamp) |
| `iat` | number | Issued at (Unix timestamp) |
| `iss` | string | Issuer (from config) |
| `aud` | string | Audience (from config) |

## Desarrollo local

1. **Levantar Postgres y Redis** (y opcionalmente el servicio Auth en contenedor):
   ```bash
   docker-compose up -d
   ```
   Esto levanta `postgres` (puerto 5432), `redis` (6379) y `auth` (3001). Si prefieres ejecutar el Auth en tu máquina (con hot reload), levanta solo infraestructura:
   ```bash
   docker-compose up -d postgres redis
   ```

2. **Variables de entorno**  
   Copia `.env.example` a `.env` y ajusta si es necesario. Para desarrollo local con Docker:
   - `DATABASE_URL=postgres://postgres:postgres@localhost:5432/auth`
   - `REDIS_URL=redis://localhost:6379`

3. **Migraciones**  
   Con Postgres en marcha:
   ```bash
   npm run migrate:up
   ```
   (Requiere `DATABASE_URL` en el entorno o en `.env`.)

4. **Seed (dev): crear tenant + admin user**  
   Esto crea (si no existen) un tenant y un usuario admin para poder hacer login y probar endpoints admin.
   ```bash
   npm run seed:dev
   ```
   Variables (ver `.env.example`): `SEED_TENANT_NAME`, `SEED_TENANT_COUNTRY_REGION`, `SEED_ADMIN_EMAIL`, `SEED_ADMIN_PASSWORD`.

5. **Arrancar el servicio en local** (fuera de Docker):
   ```bash
   npm run dev
   ```
   El servicio quedará en `http://localhost:3001`. Health: `GET /health`, JWKS: `GET /.well-known/jwks.json`, login: `POST /auth/login` con `{ "email", "password" }`.

6. **Probar login**  
   Con el seed ejecutado, usa `SEED_ADMIN_EMAIL` y `SEED_ADMIN_PASSWORD` (y el `tenant_id` que imprime el seed) para `POST /auth/login`.
