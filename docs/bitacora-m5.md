# Bitácora M5 · Feria Andina se verifica sola

**Herramienta:** Claude (Anthropic) trabajando en el repo con las reglas de `AGENTS.md`.
**Rama:** `feat/automatizacion-m5`, PR hacia `main`. Todos los commits del módulo siguen Conventional Commits.

## README
El borrador de la IA salió **solo** de `package.json`, `api/.env.example` y la estructura de carpetas, con «⚠️ COMPLETAR» donde faltaba el dato (`docs/evidencia/m5-readme-borrador.md`). Lo seguí al pie de la letra en una carpeta vacía (clon nuevo, `npm install`, bases nuevas). Salida completa en `docs/evidencia/m5-readme-verificacion.txt`.

- **Qué falló al seguirlo en limpio:**
  1. `npm run test:coverage` → **error de npm**: ese script existe en `api/`, no en la raíz. La IA completó con el comando más común, como en la parada 1 del manual.
  2. "API en http://localhost:3000": abrir esa URL daba **404 con una página HTML** de Express ("Cannot GET /"). Parecía que la API no andaba.
  3. Para ver o cambiar un pedido, `PATCH /pedidos/1/estado` respondía **401** y el README no decía cómo conseguir el token de la cooperativa.
  4. Quedaron sin resolver los ⚠️ de la versión de Node, la versión de PostgreSQL y el formato de `DATABASE_URL`.
  5. No avisaba que, sin `TEST_DATABASE_URL`, los 30 tests de integración **se saltean** y `npm test` igual da verde.
- **Qué corregí:**
  - `npm run test:coverage -w api`.
  - Las URLs que sí responden: `/health` y `/productos?cooperativaId=1`.
  - El paso `npm run token:cooperativa -- 1` con su ejemplo de `curl`.
  - **Node 22.12+**, que sale de lo que exige Vitest (`engines` de `vitest`), ahora declarado en `engines` del `package.json`.
  - **PostgreSQL 16**, la versión que usa el pipeline, con cómo instalarlo.
  - El formato de las URLs sin usuario ni clave para Homebrew.
  - El aviso sobre los tests de integración.
  - Además, el punto 2 era un bug de la API, no solo del README: el contrato dice que todas las respuestas son JSON. Lo arreglé con un test que fallaba antes: una ruta inexistente ahora responde 404 `{ "error": "Ruta no encontrada" }`.
- **Segunda pasada** con el README final, en otra carpeta vacía: todos los pasos funcionan. Instalar, crear las bases, `db:reset`, levantar API y web, crear un pedido, sacar el token, consultar el pedido, `npm test`, cobertura, lint y `check`.

## OpenAPI
`docs/openapi.yaml` (OpenAPI 3.1) con `/health`, `/productos`, `/pedidos`, `/pedidos/{id}` y `/pedidos/{id}/estado`. Tiene parámetros, bodies, esquemas, autenticación Bearer y todos los códigos de respuesta. Pasa el validador oficial (`openapi-spec-validator`).

El borrador salió de los docs en markdown (`docs/api-productos.md` y `docs/api-pedidos.md`) y después lo comparé con el código de dos formas (`docs/evidencia/m5-comparacion-openapi.txt`):
1. **Rutas:** saqué de Express las rutas que existen de verdad y las crucé con los `paths`.
2. **Respuestas:** levanté la API contra PostgreSQL y le hice **25 peticiones** válidas e inválidas. Anoté cada código real y validé cada body contra el esquema documentado (jsonschema).

- **Diferencias que encontró la comparación:**
  - **`GET /health` existe en el código y no estaba en el OpenAPI**, porque la documentación de la que partió el borrador no lo mencionaba. Agregado.
  - **Dos mensajes de error 400 reales no figuraban:**
    - "El cuerpo no es un JSON válido", en `POST /pedidos` y `PATCH /pedidos/{id}/estado`;
    - "El pedido tiene que ser un objeto JSON", en `POST /pedidos`.
    
    Agregados como ejemplos.
  - Los códigos (200, 201, 400, 401, 404 y 409) y la forma de los bodies **coincidieron** en las 25 peticiones.
- **Para que no se vuelva a desincronizar:** `api/src/openapi.test.ts` compara en cada corrida del pipeline las rutas de Express con las del OpenAPI. Lo probé: borré `/health` del OpenAPI y el test falló marcando `- GET /health`.

## PR y versión
- **PR:** https://github.com/lucastinte/feria-andina/pull/4
  - La descripción tiene qué cambia, por qué, cómo probarlo y riesgos. La generé con `/describir-pr` y la revisé a mano.
  - Le corregí el "por qué" para que dijera lo que pide el módulo.
  - Sumé la nota de que el PR incluye #1, #2 y #3 porque todavía no están en `main`. El propio skill marca que un PR con varios temas conviene separarlo.
- **Versión nueva: 0.2.0** (`CHANGELOG.md`, formato Keep a Changelog).
  - **Por qué esa versión:** desde la 0.1.0 (27/11, el andamiaje del M1) hubo **8 commits `feat`** y **ningún cambio que rompa**: ningún `feat!` ni `BREAKING CHANGE`. Los endpoints que ahora piden token nunca se habían publicado sin él. `feat` sube la versión menor: 0.1.0 → **0.2.0**.
  - **Por qué no 1.0.0:** el MVP todavía no está completo (pantallas de pedidos, login y panel de ventas son del M6). Mientras sea 0.x, la API puede cambiar.
  - Las versiones de `package.json` (raíz, `api` y `web`) quedaron en 0.2.0. El tag `v0.2.0` y el release se crean cuando el PR entre a `main`.
- Corregí un commit antes de subirlo: la skill `/describir-pr` había quedado como `feat:`, y es una herramienta del equipo, no una funcionalidad. Habría inflado la versión. Quedó como `chore:`.

## Pipeline
`.github/workflows/ci.yml`:
- **Cuándo corre:** en cada PR (incluye los que van a `main`) y en cada push a `main`.
- **Pasos:** `npm ci`, `npm run lint`, `npm run typecheck`, `npm test` y `npm run build`.
- **Base de datos:** un **PostgreSQL 16 de prueba** dentro del job, para que corran los 30 tests de integración. Si faltara esa base, el pipeline falla en vez de saltearse los tests en silencio.
- **Seguridad:** permisos mínimos (`contents: read`) y sin secretos en el YAML.
- **Versiones de las acciones:** `actions/checkout@v7` y `actions/setup-node@v7`. Verifiqué en los repos oficiales (tags `v*`) que v7 es la versión mayor actual de las dos.

- **Corrida en rojo:** ⚠️ **pendiente.** GitHub no ejecuta ningún job de la cuenta: *"The job was not started because your account is locked due to a billing issue"* (https://github.com/lucastinte/feria-andina/actions/runs/47222122469, 0 pasos ejecutados). Una tarjeta cargada falló la autorización de prueba. Sacarla no levantó el bloqueo; falta cargar una que acepte cargos en dólares o pedirle a soporte que lo levante. Esa corrida **no** cuenta como "rojo": falla por la cuenta, no por un test.
  - **Qué test voy a romper:** la regla del stock, `cantidad <= stock` → `cantidad < stock`, en `hayStockSuficiente`. Mientras tanto, lo probé **en local** con `npm run check`, que corre los mismos pasos: **4 tests en rojo** y código de salida 1, incluido "con stock 5, pedir 5 → true". Revertido, código 0 (`docs/evidencia/m5-romper-pipeline-local.txt`).
- **Corrida en verde:** ⚠️ **pendiente**, por el mismo motivo.
- **Falta activar el bloqueo del merge:** Settings → Branches → regla en `main` que requiera el check "CI / test".

## Automatizaciones
| Tarea | Script o IA | Por qué |
|---|---|---|
| Correr antes de subir lo mismo que el pipeline | Script `npm run check` | Siempre los mismos 4 pasos (lint, tipos, tests y build). Lo usé en cada commit del módulo |
| Borrar y recargar la base de desarrollo | Script `npm run db:reset` | Siempre igual. Lo usé para verificar el README. Tiene una guardia que se niega con una base de producción |
| Generar el token de una cooperativa | Script `npm run token:cooperativa` (del M4) | Siempre igual y sensible: un token no se le pasa a la IA |
| Controlar lint y tests en cada PR | Pipeline (`ci.yml`) | Tiene que pasar siempre, sin depender de que alguien se acuerde |
| Que OpenAPI y rutas no se desincronicen | Test en el pipeline (`openapi.test.ts`) | Es una comparación mecánica: un test la hace mejor que la IA |
| Describir un PR | IA: `/describir-pr` | Hay que leer el diff y redactar, y cambia en cada PR. Lo usé en el PR #4 y lo revisé |

- **Lo que decidí no automatizar:**
  - **Elegir la versión y publicar el release:** es una decisión. Hay que mirar si algo rompe y revisar el borrador contra los PRs reales.
  - **Mergear a `main`:** lo hace una persona con el check en verde.
  - **El "por qué" de un PR:** si no está en los commits, la IA lo inventa. El skill está escrito para que pregunte.
  - **El formateador de Biome y los arreglos automáticos del lint:** reformatearían archivos ajenos, cosa que `AGENTS.md` prohíbe. El lint solo avisa.
  - **`npm audit fix --force`:** puede subir versiones mayores sin revisar.
- **Una propuesta de la IA que descarté:** para el lint, lo primero que aparece es **ESLint con `typescript-eslint`**. Revisé las dependencias en npm y su versión actual exige TypeScript `<6.1.0`, pero el proyecto usa **TypeScript 7.0.2**. Habría fallado o dado resultados falsos. Usé **Biome**: oficial, un solo paquete, sin depender del compilador. Lo probé rompiendo el código: detecta el `any` y la dependencia faltante en el `useEffect` (el error de la clase 3).
