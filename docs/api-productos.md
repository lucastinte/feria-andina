# API de productos · Feria Andina

> **Documento histórico** (diseño del M2/M3). El contrato vigente de la API es [`openapi.yaml`](openapi.yaml): desde la versión 0.3.0 los estados son recibido → preparado → entregado y hay login con dos roles.

Endpoint que usa el catálogo del front para mostrar los productos de una cooperativa.
Código en `api/src/productos/`; tests en `api/src/productos/productosRutas.test.ts`.

## GET /productos

### Query params
| Param | Obligatorio | Formato | Por defecto |
|---|---|---|---|
| `cooperativaId` | sí | entero positivo, solo dígitos (máx. 2147483647) | — |
| `pagina` | no | entero positivo, solo dígitos | `1` |

Pagina de a **20** productos, ordenados por nombre (y por `id` si dos se llaman igual, para que el orden sea estable entre páginas).

### Respuestas
| Código | Cuándo | Body |
|---|---|---|
| 200 | todo bien | `Producto[]` (puede venir vacío, por ejemplo en una página que no existe) |
| 400 | falta `cooperativaId` | `{ "error": "cooperativaId es obligatorio" }` |
| 400 | `cooperativaId` inválido (texto, 0, negativo, decimal, repetido, fuera de rango) | `{ "error": "cooperativaId inválido" }` |
| 400 | `pagina` inválida | `{ "error": "pagina inválida" }` |
| 500 | falla de la base u otro error inesperado | `{ "error": "Error interno del servidor" }` (el detalle va al log del servidor, nunca al cliente) |

### Producto
```json
{ "id": 1, "nombre": "Poncho de llama", "precio": 45000, "stock": 3 }
```
Solo trae las columnas que usa el front. `precio` está en ARS.

### Ejemplos
```
GET /productos?cooperativaId=1            → 200, primeros 20 productos de la cooperativa 1
GET /productos?cooperativaId=1&pagina=2   → 200, del 21 al 40
GET /productos?cooperativaId=abc          → 400 { "error": "cooperativaId inválido" }
GET /productos                            → 400 { "error": "cooperativaId es obligatorio" }
```

## Seguridad
- Todos los valores van como parámetros (`$1`, `$2`, `$3`); nunca se pegan dentro del texto SQL.
- Se valida antes de consultar la base: un dato inválido no llega nunca a PostgreSQL.

## Correr en local
1. Copiá `api/.env.example` a `api/.env` y completá `DATABASE_URL`.
2. Cargá el esquema y los datos de ejemplo:
   `psql "$DATABASE_URL" -f api/db/esquema.sql -f api/db/datos-ejemplo.sql`
3. `npm run dev:api` y probá `http://localhost:3000/productos?cooperativaId=1`.
