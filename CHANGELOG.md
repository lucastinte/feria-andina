# Changelog

Todos los cambios importantes de Feria Andina se anotan en este archivo.

El formato sigue [Keep a Changelog](https://keepachangelog.com/es-ES/1.1.0/)
y el proyecto usa [Versionado Semántico](https://semver.org/lang/es/).
Mientras la versión empiece con 0, la API todavía puede cambiar entre versiones menores.

## [Unreleased]

### Added
- Filtro del catálogo por técnica (telar, tejido a mano, cerámica): `GET /productos?tecnica=` y un selector «Técnica» en la tienda. Hace falta `npm run db:reset` para sumar la columna nueva.

### Fixed
- El registro de compradores acepta el teléfono con `+`, espacios, guiones o paréntesis (como lo autocompleta el celular) y lo guarda solo con dígitos (#14).

## [0.3.0] - 2026-12-04

### Added
- Login con dos roles, cooperativa y comprador: `POST /auth/login`, `POST /auth/registro` (compradores) y `POST /auth/logout`. Claves guardadas con `scrypt` y sesiones de 7 días guardadas como hash.
- ABM de productos para la cooperativa dueña: `POST /productos`, `PATCH /productos/:id` y `DELETE /productos/:id` (baja lógica).
- `GET /pedidos?estado=`: pedidos de la cooperativa, del más nuevo al más viejo, con nombre de cada producto.
- Panel de ventas `GET /ventas`: unidades y total por producto y por mes (hora de Jujuy), sin cancelados.
- `GET /cooperativas` para elegir a quién comprarle.
- Web: tienda con selector de cooperativa y paginación, carrito que no deja pasar el stock, ingreso y registro, y panel de la cooperativa con pestañas Pedidos, Productos y Ventas. Usable en celular.
- Datos de ejemplo para la demo: 2 cooperativas, 7 productos, 3 usuarios y pedidos de octubre a diciembre.
- Documentos de cierre: `docs/plan.md`, `docs/bitacora.md`, `docs/impacto.md` y `docs/cheatsheet.md`.

### Changed
- **Rompe compatibilidad:** los estados del pedido ahora son `recibido → preparado → entregado` (más `cancelado` desde recibido o preparado), como pide el brief.
- **Rompe compatibilidad:** `POST /pedidos` exige una sesión de comprador y toma sus datos de la cuenta.
- La identificación de cooperativas pasa del token manual al login; se quitó `npm run token:cooperativa`.
- Contrato `docs/openapi.yaml` en la versión 0.3.0 con todas las rutas nuevas.

### Fixed
- El catálogo muestra el stock actualizado después de confirmar un pedido.
- Las pantallas ya no quedan más anchas que un celular de 390 px.

### Security
- Cada cooperativa ve y modifica solo sus productos, pedidos y ventas (lo ajeno responde 404); un comprador recibe 403 en las rutas de cooperativa.
- Email inexistente y clave incorrecta responden el mismo 401, para no revelar qué emails tienen cuenta.

## [0.2.0] - 2026-12-03

### Added
- Catálogo en la web: slice `catalogo` de Redux, `Catalogo` y `TarjetaProducto` con precio en pesos y «Sin stock», usable en celular.
- `GET /productos?cooperativaId=&pagina=`: productos de una cooperativa, de a 20, con validación y SQL parametrizado.
- API de pedidos: `POST /pedidos` (descuenta stock en una transacción), `GET /pedidos/:id` y `PATCH /pedidos/:id/estado` (cancelar devuelve el stock).
- Identificación de cooperativas con token (`npm run token:cooperativa -- <id>`); en la base se guarda solo su hash.
- Contrato `docs/openapi.yaml` de `/health`, `/productos` y `/pedidos`, con un test que lo compara con las rutas reales.
- Pipeline de CI en GitHub Actions: lint, tipos, tests (con PostgreSQL de prueba) y build en cada PR.
- Lint con Biome (`npm run lint`) y scripts `npm run check` y `npm run db:reset`.
- Comandos de IA del equipo en `.agents/skills/`: `nuevo-endpoint`, `debug-error`, `refactor-seguro` y `describir-pr`.
- Tests de integración contra PostgreSQL y medición de cobertura (`npm run test:coverage -w api`).

### Changed
- Los ids de cooperativas, productos y pedidos son números (antes el diseño los tenía como texto).
- README reescrito y verificado en una carpeta limpia: requisitos (Node 22.12+, PostgreSQL 16), bases de datos y uso de la API.

### Fixed
- Un body con JSON mal formado responde 400 en vez de 500.
- Las rutas que no existen responden 404 en JSON en vez de una página HTML.

### Security
- `GET /pedidos/:id` y `PATCH /pedidos/:id/estado` exigen el token de la cooperativa y solo ven sus propios pedidos (antes cualquiera podía ver los datos del comprador y cancelar pedidos ajenos; OWASP A01).
- La API ya no envía la cabecera `X-Powered-By`.
- Los errores internos responden un mensaje genérico, sin detalles de la base.

## [0.1.0] - 2026-11-27

### Added
- Monorepo con npm workspaces: `web/` (React + TypeScript + Vite) y `api/` (Node.js + Express + TypeScript).
- `AGENTS.md` y `.github/copilot-instructions.md` con las reglas para asistentes de IA.

[Unreleased]: https://github.com/lucastinte/feria-andina/compare/v0.3.0...HEAD
[0.3.0]: https://github.com/lucastinte/feria-andina/compare/v0.2.0...v0.3.0
[0.2.0]: https://github.com/lucastinte/feria-andina/compare/v0.1.0...v0.2.0
[0.1.0]: https://github.com/lucastinte/feria-andina/releases/tag/v0.1.0
