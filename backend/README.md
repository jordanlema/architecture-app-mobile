# Architecture API

Backend para la app móvil de gestión de obras. Está construido con NestJS, PostgreSQL y TypeORM.

## Desarrollo local

1. Copia `.env.example` a `.env`, define una clave `JWT_SECRET` aleatoria de al menos 32 caracteres y genera `MFA_ENCRYPTION_KEY` con `node -e "console.log(require('node:crypto').randomBytes(32).toString('base64'))"`.
2. Inicia PostgreSQL con `docker compose up -d database`.
3. Instala dependencias con `npm install`.
4. Crea la primera cuenta `architect` con `npm run create:architect`.
5. Inicia la API con `npm run start:dev`.

La API escucha en el puerto `3000`. `GET /health` indica si el proceso está disponible. En desarrollo, TypeORM sincroniza el esquema. Antes de producción se deben configurar migraciones.

## Rutas actuales

- `POST /auth/login`: autentica un usuario activo y devuelve el token y usuario en el envelope compatible con la app móvil.
- `POST /auth/mfa/setup`, `/auth/mfa/enable` y `/auth/mfa/disable`: configurar TOTP; `POST /auth/mfa/verify` completa el desafío de inicio de sesión de cinco minutos.
- `GET /projects`, `GET /projects/overview` y `POST /projects`: listar, resumir y crear obras del arquitecto autenticado.
- `GET /projects/assigned`: listar obras del residente autenticado.
- `POST /residents`, `GET /residents` y `GET /residents/available`: crear y consultar residentes creados por el arquitecto.
- `PUT /projects/:projectId/resident` y `DELETE /projects/:projectId/resident`: asignar o retirar un residente de una obra propia.
- `POST /projects/:projectId/budget/preview`, `POST /projects/:projectId/budget` y `DELETE /projects/:projectId/budget`: previsualizar XLSX, guardar o eliminar el presupuesto.
- `/projects/:projectId/progress`: registrar y consultar planillas, corregir devoluciones, revisar, rectificar versiones aprobadas, consultar historial y resumen económico.
- `/projects/:projectId/incidents`: reportar imprevistos y aprobarlos o rechazarlos; la aprobación crea el rubro en el presupuesto.
- `/projects/:projectId/expenses`: registrar gastos, revisar los pendientes y consultar el resumen financiero del arquitecto. El residente solo consulta los gastos que registró.

La cuenta inicial se lee de `BOOTSTRAP_ARCHITECT_EMAIL`, `BOOTSTRAP_ARCHITECT_NAME` y `BOOTSTRAP_ARCHITECT_PASSWORD`. Usa una contraseña distinta de la de ejemplo y borra esas variables después de crear la cuenta.
