# API de pedidos · Feria Andina (MVP)

Diseño aprobado en 4 pasos encadenados (ver `docs/bitacora-m2.md`). Es el insumo de la clase en vivo 2, donde se convierte en código.

**Alcance del MVP:** crear un pedido, consultarlo y cambiar su estado. Fuera del MVP: pagos, envíos, autenticación, edición de ítems, listados y filtros. Precios en ARS.

## 1. Modelo de datos

### Entidades

**Cooperativa**
| Campo | Tipo | Notas |
|---|---|---|
| `id` | string | identificador único |
| `nombre` | string | obligatorio |
| `localidad` | string | por ejemplo "Abra Pampa" |

**Producto**
| Campo | Tipo | Notas |
|---|---|---|
| `id` | string | identificador único |
| `cooperativaId` | string | pertenece a **una** cooperativa |
| `nombre` | string | obligatorio |
| `precio` | number | ARS, ≥ 0, hasta 2 decimales |
| `stock` | number | entero ≥ 0 |

**Pedido**
| Campo | Tipo | Notas |
|---|---|---|
| `id` | string | identificador único |
| `cooperativaId` | string | un pedido es de **una sola** cooperativa |
| `comprador` | `{ nombre: string, telefono: string }` | datos de contacto, sin cuenta de usuario en el MVP; `telefono` solo números, 8 a 15 dígitos |
| `items` | `ItemPedido[]` | uno o más ítems (ver ItemPedido) |
| `estado` | `Estado` | ver sección de estados |
| `total` | number | ARS, calculado por el servidor |
| `creadoEn` | string | fecha ISO 8601 |
| `actualizadoEn` | string | fecha ISO 8601 |

**ItemPedido**
| Campo | Tipo | Notas |
|---|---|---|
| `productoId` | string | referencia a Producto |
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

Todas las respuestas son JSON. Los errores siempre tienen esta forma:

```json
{ "error": "Mensaje claro en español", "detalles": ["opcional, una línea por campo inválido"] }
```

### POST /pedidos — crear un pedido

Body:
```json
{
  "cooperativaId": "coop-1",
  "comprador": { "nombre": "Ana Quispe", "telefono": "3885551234" },
  "items": [
    { "productoId": "prod-1", "cantidad": 2 },
    { "productoId": "prod-2", "cantidad": 1 }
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
- **404** → no existe un pedido con ese `id`.

### PATCH /pedidos/:id/estado — cambiar el estado

Body:
```json
{ "estado": "confirmado" }
```

Respuestas:
- **200 OK** → el pedido actualizado (con `actualizadoEn` nuevo).
- **400** → `estado` ausente o con un valor que no existe.
- **404** → no existe un pedido con ese `id`.
- **409** → la transición no está permitida desde el estado actual (por ejemplo `entregado` → `pendiente`).

## 3. Estructura en Express

```
api/src/
├── index.ts                      # arma la app, monta las rutas y el manejador de errores
├── cooperativas/
│   └── cooperativasRepositorio.ts  # lee cooperativas (para validar que existan)
├── productos/
│   └── productosRepositorio.ts     # lee productos y actualiza su stock
├── errores/
│   ├── ErrorDeNegocio.ts         # error con código HTTP (400, 404, 409)
│   └── manejarErrores.ts         # middleware final: ErrorDeNegocio → { error, detalles }
└── pedidos/
    ├── tipos.ts                  # Pedido, ItemPedido, Estado, tipos de entrada
    ├── pedidosRutas.ts           # define las 3 rutas y las conecta a los controladores
    ├── pedidosControlador.ts     # lee req, llama al servicio, responde con el código HTTP
    ├── pedidosServicio.ts        # reglas de negocio: total, stock, transiciones
    ├── pedidosRepositorio.ts     # interfaz de acceso a datos (en memoria en el MVP)
    ├── validarCrearPedido.ts     # valida el body de POST /pedidos
    ├── validarCambioEstado.ts    # valida el body de PATCH /pedidos/:id/estado
    └── *.test.ts                 # tests al lado de cada archivo
```

Responsabilidades:
- **Rutas:** solo conectan método + ruta con un controlador.
- **Controlador:** valida con `validarX`, llama al servicio y devuelve el código HTTP. No tiene reglas de negocio.
- **Servicio:** reglas de negocio. Lanza `ErrorDeNegocio` con el código que corresponde.
- **Repositorios:** guardan y leen datos. `pedidosRepositorio` maneja pedidos; `cooperativasRepositorio` y `productosRepositorio` le dan al servicio lo que necesita para validar existencia y stock. En el MVP son en memoria; se pueden cambiar por una base de datos sin tocar el servicio.

## 4. Validaciones y errores

### POST /pedidos
| Qué se valida | Error | Mensaje |
|---|---|---|
| `cooperativaId` presente y es texto no vacío | 400 | "cooperativaId es obligatorio" |
| `comprador.nombre` y `comprador.telefono` presentes y no vacíos | 400 | "El comprador necesita nombre y teléfono" |
| `comprador.telefono` tiene solo números, entre 8 y 15 dígitos | 400 | "Teléfono inválido" |
| `items` es un arreglo con al menos 1 elemento | 400 | "El pedido necesita al menos un producto" |
| cada `productoId` es texto no vacío | 400 | "productoId inválido" |
| cada `cantidad` es un entero ≥ 1 (no NaN, no Infinity, no decimal) | 400 | "Cantidad inválida" |
| no hay `productoId` repetido en `items` | 400 | "Hay productos repetidos en el pedido" |
| la cooperativa existe | 404 | "Cooperativa no encontrada" |
| todos los productos existen | 404 | "Producto no encontrado" |
| todos los productos son de la cooperativa del pedido | 409 | "Hay productos que no son de esta cooperativa" |
| hay stock para cada ítem | 409 | "Stock insuficiente" |

### GET /pedidos/:id
| Qué se valida | Error | Mensaje |
|---|---|---|
| el pedido existe | 404 | "Pedido no encontrado" |

### PATCH /pedidos/:id/estado
| Qué se valida | Error | Mensaje |
|---|---|---|
| `estado` es uno de los 4 valores válidos | 400 | "Estado inválido" |
| el pedido existe | 404 | "Pedido no encontrado" |
| la transición está permitida (tabla de la sección 1) | 409 | "No se puede pasar de {actual} a {nuevo}" |

### Orden de las validaciones
1. Forma del body (400) → 2. Existencia de recursos (404) → 3. Reglas de negocio (409). Así cada petición inválida devuelve siempre el mismo error.

### Códigos HTTP usados
`200` consulta y cambio de estado · `201` pedido creado · `400` datos mal formados · `404` recurso inexistente · `409` conflicto con el estado actual (stock, cooperativa, transición).
