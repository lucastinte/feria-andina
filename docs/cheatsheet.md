# Cheatsheet · Feria Andina con IA (1 página)

## Comandos
| Para | Comando |
|---|---|
| Instalar | `npm install` |
| Base de desarrollo con datos de ejemplo | `npm run db:reset` |
| Levantar API / web | `npm run dev:api` · `npm run dev:web` |
| Lo mismo que el pipeline | `npm run check` (lint, tipos, tests y build) |
| Tests de una parte | `npm test -w api` · `npm test -w web` |
| Cobertura de la API | `npm run test:coverage -w api` |
| Usuarios de prueba (clave `feria2026`) | `rosa@manosdelaquebrada.test` (coop 1) · `juan@quinoadelaltiplano.test` (coop 2) · `ana@compradora.test` (comprador) |

## Prompts que funcionaron
- **Endpoint nuevo:** `/nuevo-endpoint` + «Agregá PATCH /productos/:id según docs/openapi.yaml. Solo la cooperativa dueña; otra cooperativa → 404, con su test».
- **Bug:** `/debug-error` + el error completo + «Reproducilo con un test que falle antes de arreglar nada».
- **Refactor:** `/refactor-seguro` + «Sin cambiar comportamiento: corré los tests antes y después».
- **PR:** `/describir-pr` → qué cambia, por qué, cómo probarlo y riesgos.
- **Revisión:** «Hacé code review como senior: seguridad (OWASP), N+1, casos borde. Veredicto por comentario: aceptar / ajustar / descartar».
- **Verificar docs:** «Seguí el README en una carpeta vacía paso por paso y anotá cada paso que falle».

## Reglas clave de AGENTS.md
- Nada de `.env` ni secretos; variables nuevas solo en `.env.example` sin valores.
- No agregar dependencias sin preguntar · no tocar tests para que pasen · no hacer push.
- SQL siempre con `$1`, `$2`…; nunca `${}` con datos del usuario.
- Datos de una cooperativa: `autenticar(db, 'cooperativa')` + `WHERE … AND cooperativa_id = $n`; ajeno → 404.
- Escrituras en varias tablas → `db.transaccion(...)` con `FOR UPDATE`.
- Endpoint nuevo o cambiado → `docs/openapi.yaml` en el mismo PR (`openapi.test.ts` lo controla).
- Cambio visible → línea en `CHANGELOG.md` · commits Conventional Commits en español.

## Errores típicos de la IA (y cómo los atrapamos)
| Error | Cómo se detecta |
|---|---|
| Implementa el diseño con sus agujeros de seguridad | Test «otra cooperativa → 404» que falla antes del fix |
| Dependencia incompatible | `npm view <paquete> peerDependencies` antes de instalar |
| Tests que pasan sin probar nada | Romper el código a propósito: el test tiene que fallar |
| README o docs no probados | Seguirlos en una carpeta vacía |
| Bordes: ids gigantes, `NUMERIC` como texto, zona horaria | Tests de límites (stock 5: pedir 4, 5 y 6) |
| UI que se desborda en el celular | Recorrido en 390 px con chequeo `scrollWidth <= innerWidth` |
| Datos de ejemplo incoherentes | Consulta SQL que compara totales con ítems |

## Antes de mergear
`npm run check` en verde · CHANGELOG actualizado · OpenAPI al día · sin `.env` en `git status` · PR con `/describir-pr`.
