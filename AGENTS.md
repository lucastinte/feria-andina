# AGENTS.md — Feria Andina

Instrucciones para cualquier asistente de IA (Claude Code, Cursor, Copilot, Antigravity, etc.) que trabaje en este repo. Si algo de acá choca con un pedido puntual, preguntá antes de actuar.

## Proyecto
Feria Andina es un marketplace de productores y artesanos de la Puna (Cardón Software). Precios en pesos argentinos (ARS).

## Stack
- `web/`: React 19 + TypeScript (strict) + Vite. Tests con Vitest.
- `web/`: estado compartido con Redux Toolkit (`web/src/store.ts`, hooks tipados en `web/src/hooks.ts`). Tests de componentes con Testing Library.
- `api/`: Node.js 22 + Express + TypeScript (strict) + PostgreSQL (`pg`). Tests con Vitest y Supertest. Esquema en `api/db/esquema.sql`.
- Monorepo con npm workspaces. Gestor de paquetes: **npm** (no pnpm ni yarn).

## Comandos
| Acción | Comando (desde la raíz) |
|---|---|
| Instalar | `npm install` |
| Levantar web | `npm run dev:web` |
| Levantar api | `npm run dev:api` |
| Tests de todo | `npm test` |
| Tests de una parte | `npm test -w web` / `npm test -w api` |
| Chequeo de tipos | `npm run typecheck` |

Antes de dar una tarea por terminada, corré `npm test` y `npm run typecheck` y confirmá que pasan.

## Convenciones
- **Idioma:** nombres del dominio, mensajes de error y textos de UI en español (`calcularTotal`, `"Cantidad inválida"`). Palabras técnicas estándar en inglés están bien (`handler`, `props`).
- **Nombres:** funciones y variables en camelCase; componentes y tipos en PascalCase; un archivo por función o componente, con el mismo nombre (`calcularTotal.ts`, `ProductoCard.tsx`).
- **Exports:** solo exports con nombre; no `export default`.
- **Tipos:** prohibido `any`. Tipá entradas y salidas de las funciones exportadas.
- **Errores:** validá las entradas en el borde de la función y lanzá `Error` con mensaje claro en español. No devuelvas `null` ni valores mágicos para indicar error.
- **Dinero:** redondeá a 2 decimales solo en el resultado final, no en pasos intermedios.
- **Tests:** al lado del archivo, con sufijo `.test.ts` (`calcularTotal.test.ts`). Cada función nueva lleva tests del caso normal y de al menos un caso de error.
- **Organización:** `web/src/<dominio>/` (por ejemplo `carrito/`, `catalogo/`); `api/src/<recurso>/`.
- **SQL:** todos los valores van como parámetros (`$1`, `$2`…); nunca pegues datos del usuario con `${}`. Para elegir columnas (por ejemplo, ordenar) usá una lista blanca. Traé solo las columnas que se usan: nada de `SELECT *`.
- **Ids:** son `INTEGER` de PostgreSQL. Validalos como enteros positivos, solo dígitos y hasta 2147483647; si no, respondé 400 con `{ error }`.
- **Dinero desde la base:** node-postgres devuelve `NUMERIC` como texto; convertí a número antes de responder.
- **Errores HTTP:** 400 para datos inválidos; 500 con mensaje genérico. Nunca devuelvas al cliente el error de la base.
- **Estado en el front:** los datos que usan varias pantallas van en Redux; usá `useAppSelector` y `useAppDispatch`, no `useSelector` ni `useDispatch` directos.
- **Componentes:** props tipadas (nada de `any`), `key` con el `id` del dato (nunca el índice) y `<button>` para las acciones (nunca `<div onClick>`).
- **Tests de componentes:** con `// @vitest-environment jsdom`, buscando por rol o por texto. Después de generar un test, rompé el código a propósito y confirmá que falla.
- **Control de acceso:** todo endpoint que lee o cambia datos de una cooperativa exige su token y filtra en el SQL por `cooperativa_id` de quien pide (`WHERE id = $1 AND cooperativa_id = $2`). Un recurso ajeno responde 404. Cada endpoint nuevo lleva un test "otra cooperativa → 404".
- **Transacciones:** si una operación escribe en más de una tabla (pedido + stock), va en `db.transaccion(...)`; lo que se lee para decidir se bloquea con `FOR UPDATE`.
- **Tests de integración:** contra la base de prueba (`TEST_DATABASE_URL`, con "test" en el nombre), nunca simulando la base ni la función que se prueba. Probá los límites de cada regla (por ejemplo stock 5: pedir 4, 5 y 6).
- **Fixes de seguridad:** primero un test que reproduce el ataque y falla; después el fix.
- **Commits:** chicos y con Conventional Commits en español: `feat(web): …`, `fix(api): …`, `test: …`, `docs: …`, `chore: …`.

## Lo que la IA NO debe hacer
- No leer, crear, editar ni commitear `.env` ni ningún secreto. Para variables nuevas, agregalas a `.env.example` sin valores reales.
- No agregar dependencias nuevas sin preguntar primero.
- No modificar ni borrar tests existentes para que "pasen"; si un test está mal, explicá por qué.
- No tocar archivos fuera del alcance de la tarea (ni reformatear archivos ajenos).
- No hacer `git push`, `git push --force` ni reescribir historial.
- No inventar APIs, endpoints o campos que no existan en el código; si falta información, preguntá.
