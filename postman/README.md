# Postman — Blue Resilience Auth (M02)

Importa la colección:

- `blue-resilience-auth.postman_collection.json`

## Variables (Collection variables)

Rellena estas variables antes de empezar:

- `baseUrl`: por defecto `http://localhost:3001`
- `tenant_id`: UUID del tenant (si tu login requiere tenant)
- `admin_email`
- `admin_password`

Si has corrido el seed de dev (`npm run seed:dev`), puedes usar:

- `admin_email=admin@local`
- `admin_password=ChangeMe123!`
- `tenant_id`: el valor que imprime el seed

Variables que se rellenan automáticamente:

- `admin_access_token`: se setea al ejecutar **Auth → Admin Login**
- `refresh_token`: se setea al ejecutar **Auth → Admin Login**
- `tenant_created_id`, `role_id`, `user_id`: se setean al ejecutar los requests de creación en **Admin**

## Uso recomendado

1. Ejecuta `Public/Health` y `Public/JWKS (.well-known)`
2. Ejecuta `Auth/Admin Login (sets admin_access_token, refresh_token)`
3. Ya puedes usar los requests bajo `Admin/*` (Bearer `{{admin_access_token}}`)

Notas:

- Postman no puede “llamar” automáticamente a otro request sin usar el Runner/Flows. Por eso los endpoints admin asumen que ejecutas primero el login admin.
- Si Redis está activo, `/auth/login` puede responder `429` por rate limit o lockout (`Retry-After`).

