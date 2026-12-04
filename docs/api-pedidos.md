# API de pedidos · Feria Andina (MVP)

> **Documento histórico** (diseño del M2/M3). El contrato vigente de la API es [`openapi.yaml`](openapi.yaml): desde la versión 0.3.0 los estados son recibido → preparado → entregado y hay login con dos roles.

Diseño aprobado en 4 pasos encadenados (ver `docs/bitacora-m2.md`). Es el insumo de la clase en vivo 2, donde se convierte en código.

**Alcance del MVP:** crear un pedido, consultarlo y cambiar su estado. Fuera del MVP: pagos, envíos, autenticación, edición de ítems, listados y filtros. Precios en ARS.

## 1. Modelo de datos

### Entidades

**Cooperativa**
| Campo | Tipo | Notas |
|---|---|---|
| `id` | number | entero positivo (SERIAL en PostgreSQL) |
| `nombre` | string | obligatorio |
| `localidad` | string | por ejemplo "Abra Pampa" |

**Producto**
| Campo | Tipo | Notas |
|---|---|---|
| `id` | number | entero positivo (SERIAL en PostgreSQL) |
| `cooperativaId` | number | pertenece a **una** cooperativa |
| `nombre` | string | obligatorio |
| `precio` | number | ARS, ≥ 0, hasta 2 decimales |
| `stock` | number | entero ≥ 0 |

**Pedido**
| Campo | Tipo | Notas |
|---|---|---|
| `id` | number | entero positivo (SERIAL en PostgreSQL) |
| `cooperativaId` | number | un pedido es de **una sola** cooperativa |
| `comprador` | `{ nombre: string, telefono: string }` | datos de contacto, sin cuenta de usuario en el MVP; `telefono` solo números, 8 a 15 dígitos |
| `items` | `ItemPedido[]` | uno o más ítems (ver ItemPedido) |
| `estado` | `Estado` | ver sección de estados |
| `total` | number | ARS, calculado por el servidor |
| `creadoEn` | string | fecha ISO 8601 |
| `actualizadoEn` | string | fecha ISO 8601 |

**ItemPedido**
| Campo | Tipo | Notas |
|---|---|---|
| `productoId` | number | referencia a Producto |
| `cantidad` | number | entero ≥ 1 |
| `precioUnitario` | number | copia del precio del producto al momento de crear el pedido |

### Relaciones
- Una **Cooperativa** tiene muchos **Productos**.
- Una **Cooperativa** recibe muchos **Pedidos**.
- Un **Pedido** tiene uno o más **ItemPedido**; cada ítem apunta a un **Producto** de la misma cooperativa del pedido.

### Estados y transiciones
`Estado = 'pendiente' | 'confirmado' | 'entregado' | 'cancelado'`

| Desde | Puede pasar a |
|---|---|
| `pendiente` | `confirmado`, `cancelado` |
| `confirmado` | `entregado`, `cancelado` |
| `entregado` | — (final) |
| `cancelado` | — (final) |

### Reglas del modelo
- El `total` lo calcula el servidor: suma de `precioUnitario × cantidad` por ítem, redondeada a 2 decimales **solo al final** (como `calcularTotal` en la web).
- Al crear un pedido se descuenta el `stock` de cada producto. Al pasar a `cancelado`, se devuelve.

## 2. Contrato de endpoints

> **Cambios del M4:** los ids son números (PostgreSQL); `GET` y `PATCH` exigen identificarse como cooperativa (OWASP A01); un id que no es número o un body que no es JSON responden 400.

### Autenticación de cooperativas
`GET /pedidos/:id` y `PATCH /pedidos/:id/estado` exigen la cabecera `Authorization: Bearer <token>`. Cada cooperativa tiene su token (se genera con `npm run token:cooperativa -w api -- <id>`); en la base se guarda solo su hash SHA-256. `POST /pedidos` es público: lo usa el comprador.
- Sin cabecera → **401** `"Falta identificarse"`. Token que no existe → **401** `"Credenciales inválidas"`.
- Un pedido de **otra** cooperativa responde **404**, igual que uno inexistente: responder 403 confirmaría que existe.

Todas las respuestas son JSON. Los errores siempre tienen esta forma:

```json
{ "error": "Mensaje claro en español", "detalles": ["opcional, una línea por campo inválido"] }
```

### POST /pedidos — crear un pedido

Body:
```json
{
  "cooperativaId": 1,
  "comprador": { "nombre": "Ana Quispe", "telefono": "3885551234" },
  "items": [
    { "productoId": 1, "cantidad": 2 },
    { "productoId": 2, "cantidad": 1 }
  ]
}
```

Respuestas:
- **201 Created** → el pedido completo (`id`, `cooperativaId`, `comprador`, `estado: "pendiente"`, `items` con `precioUnitario`, `total`, `creadoEn`, `actualizadoEn`).
- **400** → body inválido (ver sección 4).
- **404** → la cooperativa o algún producto no existe.
- **409** → algún producto no es de esa cooperativa, o no hay stock suficiente.

### GET /pedidos/:id — consultar un pedido

Respuestas:
- **200 OK** → el pedido completo.
- **400** → el `id` no es un entero positivo.
- **401** → falta el token o no es válido.
- **404** → no existe un pedido con ese `id` en tu cooperativa.

### PATCH /pedidos/:id/estado — cambiar el estado

Body:
```json
{ "estado": "confirmado" }
```

Respuestas:
- **200 OK** → el pedido actualizado (con `actualizadoEn` nuevo).
- **400** → `id` inválido, o `estado` ausente o con un valor que no existe.
- **401** → falta el token o no es válido.
- **404** → no existe un pedido con ese `id` en tu cooperativa.
- **409** → la transición no está permitida desde el estado actual (por ejemplo `entregado` → `pendiente`).

## 3. Estructura en Express

Estructura real después del M4 (un archivo por función, como pide `AGENTS.md`):

```
api/src/
├── index.ts                         # arranca el servidor con DATABASE_URL
├── app.ts                           # arma la app, monta las rutas y el manejador de errores
├── baseDeDatos.ts                   # consultas y transacciones sobre PostgreSQL (pg)
├── errores/
│   ├── ErrorDeNegocio.ts            # error con código HTTP (400, 401, 404, 409)
│   └── manejarErrores.ts            # middleware final: { error } y 500 genérico
├── validaciones/                    # aEnteroPositivo (params), esIdValido (body)
├── cooperativas/
│   ├── cooperativasRepositorio.ts   # existeCooperativa
│   ├── autenticarCooperativa.ts     # middleware: token → res.locals.cooperativaId
│   └── crearTokenCooperativa.ts     # comando para generar el token de una cooperativa
├── productos/
│   └── productosRepositorio.ts      # bloquearProductos (FOR UPDATE) y ajustarStock
└── pedidos/
    ├── tipos.ts                     # Pedido, ItemPedido, Estado, NuevoPedido
    ├── pedidosRutas.ts              # rutas + controlador: valida, llama al servicio, responde
    ├── crearPedido.ts               # servicio: transacción con stock y total
    ├── obtenerPedido.ts             # servicio: pedido de la cooperativa autenticada
    ├── cambiarEstadoPedido.ts       # servicio: transiciones; cancelar devuelve stock
    ├── pedidosRepositorio.ts        # SQL de pedidos e ítems
    ├── puedeCambiarEstado.ts, hayStockSuficiente.ts, calcularTotalPedido.ts  # reglas puras
    ├── validarCrearPedido.ts, validarCambioEstado.ts                         # validaciones (400)
    └── *.test.ts                    # unitarios; *.integracion.test.ts usa PostgreSQL de prueba
```

Responsabilidades:
- **Rutas:** validan la entrada (400), toman la cooperativa autenticada y llaman al servicio. No tienen reglas de negocio. (El M2 separaba rutas y controlador; con tres rutas cortas se juntaron, como en productos.)
- **Servicios:** reglas de negocio y transacciones. Lanzan `ErrorDeNegocio` con el código que corresponde.
- **Repositorios:** solo SQL parametrizado. Reciben un `Consultor`, que puede ser la base o una transacción en curso.
- **Reglas puras:** sin base de datos, con tests unitarios de casos borde.

### Tests de integración
Usan una base PostgreSQL **de prueba** que se vacía en cada test: `TEST_DATABASE_URL` en `api/.env` (su nombre tiene que incluir "test"). Sin esa variable, se saltean.
```
createdb feria_andina_test
npm test -w api
npm run test:coverage -w api
```

## 4. Validaciones y errores

### POST /pedidos
| Qué se valida | Error | Mensaje |
|---|---|---|
| el body es un objeto JSON | 400 | "El pedido tiene que ser un objeto JSON" |
| `cooperativaId` presente | 400 | "cooperativaId es obligatorio" |
| `cooperativaId` es un entero positivo | 400 | "cooperativaId inválido" |
| `comprador.nombre` y `comprador.telefono` presentes y no vacíos | 400 | "El comprador necesita nombre y teléfono" |
| `comprador.telefono` tiene solo números, entre 8 y 15 dígitos | 400 | "Teléfono inválido" |
| `items` es un arreglo con al menos 1 elemento | 400 | "El pedido necesita al menos un producto" |
| cada `productoId` es un entero positivo | 400 | "productoId inválido" |
| cada `cantidad` es un entero entre 1 y 2147483647 (no NaN, no decimal) | 400 | "Cantidad inválida" |
| no hay `productoId` repetido en `items` | 400 | "Hay productos repetidos en el pedido" |
| la cooperativa existe | 404 | "Cooperativa no encontrada" |
| todos los productos existen | 404 | "Producto no encontrado" |
| todos los productos son de la cooperativa del pedido | 409 | "Hay productos que no son de esta cooperativa" |
| hay stock para cada ítem | 409 | "Stock insuficiente" |

### GET /pedidos/:id
| Qué se valida | Error | Mensaje |
|---|---|---|
| hay token de cooperativa válido | 401 | "Falta identificarse" / "Credenciales inválidas" |
| el `id` es un entero positivo | 400 | "id de pedido inválido" |
| el pedido existe y es de esa cooperativa | 404 | "Pedido no encontrado" |

### PATCH /pedidos/:id/estado
| Qué se valida | Error | Mensaje |
|---|---|---|
| hay token de cooperativa válido | 401 | "Falta identificarse" / "Credenciales inválidas" |
| el `id` es un entero positivo | 400 | "id de pedido inválido" |
| `estado` es uno de los 4 valores válidos | 400 | "Estado inválido" |
| el pedido existe y es de esa cooperativa | 404 | "Pedido no encontrado" |
| la transición está permitida (tabla de la sección 1) | 409 | "No se puede pasar de {actual} a {nuevo}" |

### Orden de las validaciones
1. Identificación (401) → 2. Forma del body y de los parámetros (400) → 3. Existencia de recursos (404) → 4. Reglas de negocio (409). Así cada petición inválida devuelve siempre el mismo error.

### Códigos HTTP usados
`200` consulta y cambio de estado · `201` pedido creado · `400` datos mal formados (incluye JSON roto) · `401` sin identificarse · `404` recurso inexistente o de otra cooperativa · `409` conflicto con el estado actual (stock, cooperativa, transición).
