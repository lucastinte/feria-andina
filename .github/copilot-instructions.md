# Instrucciones para GitHub Copilot — Feria Andina

La fuente de verdad es [`AGENTS.md`](../AGENTS.md) en la raíz. Este archivo resume lo mismo para Copilot; si alguna vez difieren, vale `AGENTS.md`.

## Stack
- `web/`: React 19 + TypeScript strict + Vite, tests con Vitest.
- `api/`: Node.js 22 + Express + TypeScript strict + PostgreSQL (`pg`), tests con Vitest y Supertest. SQL siempre parametrizado (`$1`, `$2`…).
- `web/`: estado compartido con Redux Toolkit; usá `useAppSelector` y `useAppDispatch` de `web/src/hooks.ts`.
- Monorepo con npm workspaces. Usá **npm**.

## Comandos
- `npm install` · `npm run dev:web` · `npm run dev:api`
- `npm test` (todo) · `npm test -w web` / `npm test -w api`
- `npm run typecheck` · `npm run lint` · `npm run check` (lo mismo que el pipeline) · `npm run db:reset`

## Convenciones
- Dominio, errores y textos de UI en español (`calcularTotal`, `"Cantidad inválida"`).
- camelCase para funciones/variables, PascalCase para componentes/tipos; un archivo por función o componente, con su mismo nombre.
- Solo exports con nombre, nunca `export default`. Prohibido `any`.
- Validá entradas y lanzá `Error` con mensaje en español; no devuelvas `null` para indicar error.
- Dinero en ARS: redondeá a 2 decimales solo en el resultado final.
- Tests al lado del archivo (`*.test.ts`), con caso normal y al menos un caso de error.
- Carpetas por dominio: `web/src/<dominio>/`, `api/src/<recurso>/`.
- Commits chicos con Conventional Commits en español.

## No hacer
- No sugerir ni tocar `.env` ni secretos; usá `.env.example` sin valores reales.
- No agregar dependencias sin que se pida.
- No cambiar tests existentes para que pasen.
- No modificar archivos fuera de la tarea.
- No inventar APIs ni campos que no existan en el código.

## Seguridad y tests (M4)
- Endpoints de una cooperativa: exigí su token y filtrá por `cooperativa_id` en el SQL; un recurso ajeno responde 404, con su test.
- Escrituras en más de una tabla, en una transacción (`db.transaccion`).
- Tests de integración contra la base de prueba (`TEST_DATABASE_URL`), sin simular lo que se prueba.

## MVP (M6)
- Dos roles: `cooperativa` y `comprador`. Rutas protegidas con `autenticar(db, rol)` (`api/src/auth/autenticar.ts`).
- Estados del pedido: recibido → preparado → entregado; cancelado desde recibido o preparado.
- Productos con baja lógica (`activo = false`), nunca `DELETE`.
- Endpoint nuevo o cambiado → actualizá `docs/openapi.yaml` en el mismo PR. Cambio visible → línea en `CHANGELOG.md`.
