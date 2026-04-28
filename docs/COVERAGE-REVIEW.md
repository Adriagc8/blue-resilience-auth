# Revisión de coverage — blue-resilience-auth

Resumen del reporte en `coverage/lcov-report/index.html` (tras añadir `tests/unit/services/authService.test.ts`).

## Totales actuales

| Métrica    | Aprox. |
|-----------|--------|
| Statements| ~53%   |
| Branches  | ~29%   |
| Functions | ~31%   |
| Lines     | ~55%   |

Los totales globales incluyen ahora `src/db`, `src/redis`, `app.ts` y rutas admin, que tienen poca cobertura en unit tests (se cubren en integración).

## Por módulo (destacados)

| Archivo / carpeta        | Stmts   | Funcs  | Líneas | Comentario |
|-------------------------|---------|--------|--------|------------|
| **config/env.ts**       | 100%    | 100%   | 100%   | Completo. |
| **crypto/keys.ts**      | 92.59%  | 100%   | 92.59% | Cubierto vía jwtService y authService. |
| **middleware/**         | ~93%    | 100%   | ~93%   | Solo falta rama 5xx en errorHandler. |
| **services/authService.ts** | 90% | 100%   | 97%    | Cubierto con tests de servicio (deps mockeadas). |
| **services/jwtService.ts**  | 100% | 100%   | 100%   | Completo. |
| **services/lockoutService** | ~49% | 67%    | ~44%   | Sin Redis real solo se ejercitan salidas tempranas. |
| **services/rateLimitService** | ~41% | 100% | ~38%   | Igual, depende de Redis. |
| **src/db/**             | ~21%    | 0%     | ~22%   | Repositorios; cubiertos en tests de integración. |
| **routes/tenants, roles, users** | 35–45% | 0–20% | 38–52% | Solo se prueba requireAdmin; no los handlers completos. |

## Causas principales

1. **authService** (login, refresh, logout): en `auth.test.ts` y otros se hace `jest.mock('../../../src/services/authService')`, así que el código real no se ejecuta y la cobertura de ese archivo es baja.
2. **jwtService**: en `jwt-jwks.test.ts` sí se usa el servicio real (signAccessToken, verifyAccessToken, getJwksJson); si el reporte sigue mostrando 0% en funciones puede deberse al orden de carga de mocks en otros archivos.
3. **crypto/keys**: solo se ejercita al usar jwtService sin mock; si jwtService está mockeado en algún run, keys queda con poca cobertura.
4. **db/** y **redis**: no aparecen en el reporte porque no se cargan en los tests unitarios (authService está mockeado y redis también), por lo que no entran en la cobertura.

## Hecho recientemente

- **authService.test.ts**: tests del servicio real con deps mockeadas; `authService` y `jwtService` (y por tanto **crypto/keys**) pasan a tener cobertura alta en unit tests.

## Recomendaciones para subir más

1. **Rutas admin (tenants, roles, users)**: tests que, con token admin mockeado, llamen a los handlers (list, get, create, update, delete) con los servicios mockeados para no depender de DB.
2. **lockoutService / rateLimitService**: tests unitarios con Redis mockeado (p. ej. `ioredis-mock`) para cubrir las ramas que usan `getRedis()`.
3. **errorHandler**: un test que lance un error 500 y compruebe la respuesta y, si aplica, `console.error`.
4. **Integración**: con `DATABASE_URL` (y opcionalmente Redis), los tests en `tests/integration/` cubren db y flujos completos; ejecutarlos en CI cuando exista entorno de test.
