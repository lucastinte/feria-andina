# Feria Andina

Marketplace de cooperativas de productores y artesanos de la Puna. Proyecto de **Cardón Software**.

- **Web:** catálogo de productos de una cooperativa (React + TypeScript + Redux Toolkit + Vite).
- **API:** productos y pedidos con stock, estados y control de acceso por cooperativa (Node.js + Express + TypeScript + PostgreSQL).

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
npm run db:reset       # crea las tablas y carga 2 cooperativas y 5 productos de ejemplo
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
- http://localhost:5173 → el catálogo en el navegador

## 5. Usar la API de pedidos
Crear un pedido es público (lo hace el comprador):
```bash
curl -X POST http://localhost:3000/pedidos -H 'Content-Type: application/json' \
  -d '{"cooperativaId":1,"comprador":{"nombre":"Ana Quispe","telefono":"3885551234"},"items":[{"productoId":1,"cantidad":1}]}'
```
Ver o cambiar el estado de un pedido exige el token de la cooperativa:
```bash
npm run token:cooperativa -- 1     # muestra el token de la cooperativa 1 (una sola vez)
curl http://localhost:3000/pedidos/1 -H 'Authorization: Bearer TOKEN'
```
El contrato completo está en [`docs/openapi.yaml`](docs/openapi.yaml).

## 6. Tests y calidad
```bash
npm test                     # web y API (incluye 30 tests de integración contra feria_andina_test)
npm run test:coverage -w api # cobertura de la API
npm run lint                 # Biome
npm run check                # lo mismo que el pipeline: lint, tipos, tests y build
```
Si `TEST_DATABASE_URL` queda vacía, los tests de integración se saltean (en el pipeline, en cambio, fallan). La base de tests se vacía en cada corrida: no uses la de desarrollo.

## Estructura
| Carpeta | Qué hay |
|---|---|
| `web/src/catalogo/` | Slice de Redux, `Catalogo` y `TarjetaProducto` |
| `api/src/` | Rutas, servicios y repositorios por recurso (`productos/`, `pedidos/`, `cooperativas/`) |
| `api/db/` | Esquema SQL y datos de ejemplo |
| `docs/` | Contrato de la API (`openapi.yaml`), bitácoras de cada módulo y evidencias |
| `.agents/skills/` | Comandos de IA del equipo (`/describir-pr`, `/debug-error`…) |
| `.github/workflows/ci.yml` | Pipeline: lint, tipos, tests con PostgreSQL y build en cada PR |

## Cómo trabajamos
- Commits con [Conventional Commits](https://www.conventionalcommits.org/es/) y cambios anotados en [`CHANGELOG.md`](CHANGELOG.md).
- Ningún PR entra a `main` con el pipeline en rojo.
- Reglas para asistentes de IA: [`AGENTS.md`](AGENTS.md).

## Próximos pasos (fuera del MVP actual)
Pantallas para armar pedidos y cambiar su estado, selector de cooperativa y paginación en el catálogo, login de compradores y panel de ventas.
