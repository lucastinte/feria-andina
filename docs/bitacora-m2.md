# Bitácora M2 · Diseño de la API de pedidos

## Herramienta usada
Claude (Anthropic), en una sola conversación para que cada paso pudiera usar lo aprobado en el anterior. Las 3 skills de `.agents/skills/` se escribieron con la estructura de 5 partes (rol, objetivo, contexto, restricciones, formato); `nuevo-endpoint` y `refactor-seguro` incluyen un ejemplo few-shot sacado del propio repo (`GET /health` y el redondeo de `calcularTotal`).

## Cadena de prompts

### Paso 1 · Modelo de datos
- Prompt: "Rol: arquitecto backend. Objetivo: diseñar el modelo de datos de Feria Andina (marketplace de productores de la Puna). Contexto: `AGENTS.md`; el MVP es crear, consultar y cambiar de estado un pedido. Restricciones: solo cooperativas, productos y pedidos; precios en ARS; sin pagos, envíos ni usuarios. Formato: una tabla por entidad con campo, tipo y notas, más las relaciones y los estados posibles."
- Qué revisé: que todas las entidades se relacionaran entre sí, que el `total` no lo mande el cliente y que los estados tuvieran transiciones definidas.
- Qué corregí y por qué: se agregó `precioUnitario` en cada ítem (copia del precio al momento de la compra, para que un cambio de precio posterior no altere pedidos viejos) y la devolución de stock al cancelar. ⚠️ **Completá** con lo que vos corregiste o cambiarías.

### Paso 2 · Contrato de endpoints
- Prompt: "Usando el modelo de datos aprobado en el paso anterior (pegado abajo), definí el contrato de 3 endpoints: crear pedido, consultarlo y cambiar su estado. Para cada uno: método, ruta, body, respuestas y errores con su código HTTP. Que todos los errores tengan la misma forma JSON. No agregues endpoints fuera del MVP."
- Qué revisé: que cada campo del body existiera en el modelo y que cada código de error se pudiera provocar de verdad (404 por recurso inexistente, 409 por conflicto de estado o stock).
- Qué corregí y por qué: ⚠️ **Completá.**

### Paso 3 · Estructura en Express
- Prompt: "Con el modelo y el contrato aprobados, proponé la estructura de carpetas de `api/src/` con rutas, controlador, servicio, repositorio y validaciones, respetando `AGENTS.md` (un archivo por función, nombres en español, solo exports con nombre). Decí en una línea qué responsabilidad tiene cada archivo."
- Qué revisé: que el controlador no tuviera reglas de negocio y que el repositorio fuera una interfaz, para poder pasar de memoria a base de datos sin tocar el servicio.
- Qué corregí y por qué: ⚠️ **Completá.**

### Paso 4 · Validaciones y errores
- Prompt: "Con el contrato y la estructura aprobados, listá para cada endpoint qué se valida, con qué código HTTP responde y con qué mensaje en español. Definí en qué orden se valida. Cada error tiene que corresponder a uno ya declarado en el contrato."
- Qué revisé: que el orden fuera siempre forma del body (400) → existencia (404) → reglas de negocio (409), y que no apareciera ningún código que el contrato no tuviera.
- Qué corregí y por qué: ⚠️ **Completá.**

## Una decisión que tomó el equipo (y no la IA)
⚠️ **Completá con una decisión real del equipo.** Una candidata, si la tomaron ustedes: *"Un pedido pertenece a una sola cooperativa"*. Simplifica el stock y la entrega (cada cooperativa prepara lo suyo), a costa de que un comprador que quiera productos de dos cooperativas haga dos pedidos. Si la decisión fue otra (por ejemplo, permitir carritos mezclados), cambiá esta sección y `docs/api-pedidos.md` para que coincidan.

## Qué skill usaría más y por qué
⚠️ **Completá con tu opinión.** Punto de partida: `debug-error`, porque obliga a pedir el stack trace completo y a reproducir el error con un test antes de arreglar, lo que evita fixes a ciegas.
