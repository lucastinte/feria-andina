<!-- Borrador generado por la IA a partir de package.json, api/.env.example y la estructura de carpetas.
     Todavía SIN verificar: se sigue al pie de la letra en una carpeta vacía antes de usarlo. -->
# Feria Andina

Marketplace de cooperativas de productores y artesanos de la Puna (Cardón Software).

## Requisitos
- Node.js ⚠️ COMPLETAR versión (el `package.json` no tiene `engines`)
- npm
- PostgreSQL ⚠️ COMPLETAR versión y cómo instalarlo

## Instalación
```bash
git clone https://github.com/lucastinte/feria-andina.git
cd feria-andina
npm install
```

## Configuración
```bash
cp api/.env.example api/.env
```
Completá en `api/.env`:
- `DATABASE_URL`: ⚠️ COMPLETAR formato para una base local
- `TEST_DATABASE_URL`: base para los tests de integración

## Base de datos
```bash
createdb feria_andina
createdb feria_andina_test
npm run db:reset
```

## Levantar el proyecto
```bash
npm run dev:api   # API en http://localhost:3000
npm run dev:web   # web en http://localhost:5173
```

## Tests y calidad
```bash
npm test
npm run test:coverage
npm run lint
npm run check
```

## Estructura
| Carpeta | Qué hay |
|---|---|
| `web/` | React + TypeScript + Redux Toolkit + Vite |
| `api/` | Node.js + Express + TypeScript + PostgreSQL |
| `api/db/` | Esquema SQL y datos de ejemplo |
| `docs/` | Contratos de la API y bitácoras |
| `.agents/skills/` | Comandos de IA del equipo |

## Reglas para la IA
Ver [`AGENTS.md`](AGENTS.md).
