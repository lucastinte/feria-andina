# Feria Andina

Marketplace de cooperativas de productores y artesanos de la Puna. Proyecto de **Cardón Software**.

MVP para que una cooperativa deje de perder pedidos, controle su stock y vea qué se vende:

| # | Qué hace | Quién |
|---|---|---|
| RF1 | Login con dos roles: cooperativa y comprador (el comprador puede registrarse) | los dos |
| RF2 | Alta, edición y baja de productos con stock | cooperativa |
| RF3 | Armar un carrito y confirmar el pedido sin pasar el stock | comprador |
| RF4 | Cambiar el estado del pedido: recibido → preparado → entregado (o cancelado) | cooperativa |
| RF5 | Panel de ventas por producto y por mes | cooperativa |

Cada cooperativa ve y modifica solo sus datos. Se usa desde el celular.

- **Web:** React + TypeScript + Redux Toolkit + Vite.
- **API:** Node.js + Express + TypeScript + PostgreSQL. Contrato en [`docs/openapi.yaml`](docs/openapi.yaml).

> Este README se verificó siguiéndolo al pie de la letra en una carpeta vacía (ver `docs/bitacora-m5.md`).

## Requisitos
- **Node.js 22.12 o más nuevo** (lo exige Vitest; el pipeline usa Node 22) y npm.
- **PostgreSQL 16** (es la versión que usa el pipeline). En Mac: `brew install postgresql@16` y `brew services start postgresql@16`. En Linux: el paquete `postgresql` de tu distribución.

## 1. Instalar
```bash
git clone https://github.com/lucastinte/feria-andina.git
cd feria-andina
npm install
```

## 2. Configurar
```bash
cp api/.env.example api/.env
```
Completá `api/.env` (nunca lo subas al repo):
```bash
PORT=3000
DATABASE_URL=postgresql://localhost:5432/feria_andina
TEST_DATABASE_URL=postgresql://localhost:5432/feria_andina_test
```
Con PostgreSQL instalado con Homebrew alcanza con eso: el usuario es el de tu sistema y no lleva contraseña. Si tu PostgreSQL tiene usuario y clave, usá `postgresql://USUARIO:CLAVE@localhost:5432/feria_andina`.

## 3. Crear las bases
```bash
createdb feria_andina
createdb feria_andina_test
npm run db:reset       # crea las tablas y carga datos de ejemplo (2 cooperativas, 7 productos, 3 usuarios y pedidos)
```
`npm run db:reset` borra y recarga la base de **desarrollo** cada vez que lo corras. No funciona contra una base de producción.

## 4. Levantar
En dos terminales:
```bash
npm run dev:api        # API en http://localhost:3000
npm run dev:web        # web en http://localhost:5173
```
Para comprobar que anda:
- http://localhost:3000/health → `{"ok":true}`
- http://localhost:3000/productos?cooperativaId=1 → los productos de la cooperativa 1
- http://localhost:5173 → la tienda en el navegador

## 5. Probar la app
Entrá a http://localhost:5173 con estos usuarios de ejemplo (clave de todos: `feria2026`, solo para desarrollo):

| Usuario | Rol | Qué podés probar |
|---|---|---|
| `rosa@manosdelaquebrada.test` | Cooperativa «Manos de la Quebrada» | Pestañas Pedidos (cambiar estados), Productos (alta, edición, baja) y Ventas |
| `juan@quinoadelaltiplano.test` | Cooperativa «Quinoa del Altiplano» | Lo mismo, y comprobar que no ve nada de la otra cooperativa |
| `ana@compradora.test` | Comprador | Elegir cooperativa, sumar al carrito y confirmar el pedido |

Sin iniciar sesión se puede ver la tienda y armar el carrito; para confirmar hay que ingresar o crear una cuenta de comprador.

También se puede usar la API directo:
```bash
curl -X POST http://localhost:3000/auth/login -H 'Content-Type: application/json' \
  -d '{"email":"rosa@manosdelaquebrada.test","clave":"feria2026"}'
# devuelve {"token": "...", "usuario": {...}}
curl http://localhost:3000/pedidos -H 'Authorization: Bearer TOKEN'
```
El contrato completo está en [`docs/openapi.yaml`](docs/openapi.yaml).

## 6. Tests y calidad
```bash
npm test                     # web y API (incluye tests de integración contra feria_andina_test)
npm run test:coverage -w api # cobertura de la API
npm run lint                 # Biome
npm run check                # lo mismo que el pipeline: lint, tipos, tests y build
```
Si `TEST_DATABASE_URL` queda vacía, los tests de integración se saltean (en el pipeline, en cambio, fallan). La base de tests se vacía en cada corrida: no uses la de desarrollo.

## Estructura
| Carpeta | Qué hay |
|---|---|
| `web/src/` | Pantallas por dominio: `tienda/`, `catalogo/`, `carrito/`, `sesion/`, `cooperativa/` (panel) y sus slices de Redux |
| `api/src/` | Rutas, servicios y repositorios por recurso (`auth/`, `productos/`, `pedidos/`, `ventas/`, `cooperativas/`) |
| `api/db/` | Esquema SQL y datos de ejemplo |
| `docs/` | Contrato (`openapi.yaml`), `plan.md`, `bitacora.md`, `impacto.md`, `cheatsheet.md`, bitácoras por módulo y evidencias |
| `.agents/skills/` | Comandos de IA del equipo (`/describir-pr`, `/debug-error`…) |
| `.github/workflows/ci.yml` | Pipeline: lint, tipos, tests con PostgreSQL y build en cada PR |

## Cómo trabajamos
- Commits con [Conventional Commits](https://www.conventionalcommits.org/es/) y cambios anotados en [`CHANGELOG.md`](CHANGELOG.md).
- Ningún PR entra a `main` con el pipeline en rojo.
- Reglas para asistentes de IA: [`AGENTS.md`](AGENTS.md).

## Próximos pasos (fuera del MVP)
Pagos en línea, envíos, avisos por WhatsApp al comprador cuando cambia el estado, recuperar la clave y alta de cooperativas desde la app (hoy se cargan en la base).
