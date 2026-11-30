# Bitácora M2 · Diseño de la API de pedidos

## Herramienta usada
Claude (Anthropic), en una sola conversación para que cada paso pudiera usar lo aprobado en el anterior. Las 3 skills de `.agents/skills/` se escribieron con la estructura de 5 partes (rol, objetivo, contexto, restricciones, formato); `nuevo-endpoint` y `refactor-seguro` incluyen un ejemplo few-shot sacado del propio repo (`GET /health` y el redondeo de `calcularTotal`).

## Cadena de prompts

### Paso 1 · Modelo de datos
- Prompt: "Rol: arquitecto backend. Objetivo: diseñar el modelo de datos de Feria Andina (marketplace de productores de la Puna). Contexto: `AGENTS.md`; el MVP es crear, consultar y cambiar de estado un pedido. Restricciones: solo cooperativas, productos y pedidos; precios en ARS; sin pagos, envíos ni usuarios. Formato: una tabla por entidad con campo, tipo y notas, más las relaciones y los estados posibles."
- Qué revisé: la tabla de estados (pendiente → confirmado → entregado, con cancelado antes de entregar) y la regla del stock (se descuenta al crear el pedido y se devuelve al cancelar). También que el `total` lo calcule el servidor y no lo mande el cliente.
- Qué corregí y por qué: las transiciones de estado y la regla del stock las aprobé tal cual. Pero la tabla de Pedido no tenía el campo `items`, aunque el contrato del paso 2 devuelve los ítems al crear un pedido. Agregué `items: ItemPedido[]` para que el modelo y el contrato coincidan; si no, no queda claro dónde se guardan los productos de cada pedido.

### Paso 2 · Contrato de endpoints
- Prompt: "Usando el modelo de datos aprobado en el paso anterior (pegado abajo), definí el contrato de 3 endpoints: crear pedido, consultarlo y cambiar su estado. Para cada uno: método, ruta, body, respuestas y errores con su código HTTP. Que todos los errores tengan la misma forma JSON. No agregues endpoints fuera del MVP."
- Qué revisé: que cada campo del body existiera en el modelo y que cada error se pudiera provocar de verdad: 404 si el recurso no existe, 409 si hay conflicto de estado o de stock, 400 si el estado enviado no existe.
- Qué corregí y por qué: nada en el contenido. Al publicarlo en GitHub vi que el mensaje de error de transición se veía cortado y se arregló el marcador (`{actual}` y `{nuevo}`).

### Paso 3 · Estructura en Express
- Prompt: "Con el modelo y el contrato aprobados, proponé la estructura de carpetas de `api/src/` con rutas, controlador, servicio, repositorio y validaciones, respetando `AGENTS.md` (un archivo por función, nombres en español, solo exports con nombre). Decí en una línea qué responsabilidad tiene cada archivo."
- Qué revisé: que el controlador no tuviera reglas de negocio y que el repositorio fuera una interfaz, para poder pasar de memoria a base de datos sin tocar el servicio.
- Qué corregí y por qué: la separación en rutas, controlador, servicio y repositorio me pareció clara, pero la IA solo había puesto un `pedidosRepositorio`. Para crear un pedido el servicio tiene que comprobar que la cooperativa exista, que los productos existan y que haya stock, y no tenía de dónde leer esos datos. Agregué `cooperativas/cooperativasRepositorio.ts` y `productos/productosRepositorio.ts` (este último también actualiza el stock), cada uno en la carpeta de su recurso como pide `AGENTS.md`.

### Paso 4 · Validaciones y errores
- Prompt: "Con el contrato y la estructura aprobados, listá para cada endpoint qué se valida, con qué código HTTP responde y con qué mensaje en español. Definí en qué orden se valida. Cada error tiene que corresponder a uno ya declarado en el contrato."
- Qué revisé: que el orden fuera siempre forma del body (400) → existencia (404) → reglas de negocio (409), y que no apareciera ningún código que el contrato no tuviera.
- Qué corregí y por qué: del teléfono del comprador solo se validaba que no estuviera vacío, así que un valor como "abc" pasaba. Agregué la regla de que tenga solo números, entre 8 y 15 dígitos, con error 400 "Teléfono inválido". Lo corregí porque en cualquier formulario esa validación tiene que estar: si el teléfono está mal, la cooperativa no puede contactar al comprador. También lo agregué en la tabla de Pedido para que el modelo y las validaciones coincidan.

## Una decisión que tomó el equipo (y no la IA)
Un pedido pertenece a **una sola cooperativa**. Si un comprador quiere productos de varias cooperativas, hace un pedido por cada una. Lo decidí porque si se mezclan cooperativas en un mismo pedido hay productos distintos de distintos vendedores, y además varias cooperativas pueden ofrecer el mismo producto, así que no quedaría claro a quién se le pide cada cosa ni quién lo entrega. Con un pedido por cooperativa, cada una prepara solo lo suyo y el stock se controla más fácil.

## Qué skill usaría más y por qué
`debug-error`, para encontrar errores. Obliga a pasar el stack trace completo y a reproducir el error con un test antes de arreglarlo, así no se corrige a ciegas.
