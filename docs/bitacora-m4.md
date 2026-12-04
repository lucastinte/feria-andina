# Bitácora M4 · Calidad antes del deploy

**Herramienta:** Claude (Anthropic) trabajando en el repo con las reglas de `AGENTS.md`.
**Rama:** `feat/calidad-m4`, que sale de `feat/catalogo` (M3).

**Punto de partida:** la API de pedidos estaba diseñada (`docs/api-pedidos.md`, M2) pero no implementada. Para poder testear `POST /pedidos` la implementé siguiendo ese contrato. Después hice la ronda de calidad sobre ese código y sobre el del M3.

URL de commit: `https://github.com/lucastinte/feria-andina/commit/<hash>`.

## Tests
- **Reglas elegidas:** el **stock** de un pedido y las **transiciones de estado**, más el total del pedido.
- **Casos borde de la IA (✅ validados / ❌ descartados):**

| Tipo | Caso | | Por qué |
|---|---|---|---|
| Límites | Stock 5: pedir 4, 5 y 6 | ✅ | Pedir exactamente el stock tiene que funcionar y dejarlo en 0 |
| Límites | Stock 0: pedir 1 | ✅ | El producto «Sin stock» del catálogo |
| Límites | Teléfono de 7, 8, 15 y 16 dígitos | ✅ | La regla de 8 a 15 dígitos del M2 |
| Límites | Cantidad 0, 1, 2147483647 y 2147483648 | ✅ | El máximo de un INTEGER de PostgreSQL; más grande daría 500 |
| Vacíos | Pedido sin productos; comprador sin nombre o con nombre solo de espacios | ✅ | |
| Inválidos | Cantidad -1, 2.5 o NaN; ids como texto (`"1"`); body que no es objeto | ✅ | |
| Inválidos | Producto repetido en `items` | ✅ | Sumado: la IA no lo propuso y el M2 lo pide |
| Estados | Las 16 combinaciones de estados (4 permitidas, 12 prohibidas); pasar al mismo estado | ✅ | Entregado → pendiente tiene que dar 409 |
| Estados | Cancelar dos veces no devuelve el stock dos veces | ✅ | Sumado: si se devolviera dos veces, el stock quedaría inflado |
| Concurrencia | Dos personas compran el último gorro a la vez | ✅ | Solo una lo consigue; la otra recibe 409 |
| Atomicidad | Un ítem con stock y otro sin: no se descuenta ninguno | ✅ | Sumado: prueba que la transacción hace rollback |
| — | Descuento mayorista con 9, 10 y 11 unidades | ❌ | El MVP no tiene descuentos (el caso es del manual, no de Feria Andina) |
| — | Producto sin categoría | ❌ | No hay categorías en el modelo |
| — | Pedido con fecha de creación en el futuro | ❌ | La fecha la pone la base (`now()`), el cliente no la manda |

- **Tests escritos:**
  - **Unitarios:** `hayStockSuficiente`, `puedeCambiarEstado`, `calcularTotalPedido`, `validarCrearPedido` y `validarCambioEstado`.
  - **Integración:** 30 tests en `api/src/pedidos/pedidosRutas.integracion.test.ts`, con Supertest y un **PostgreSQL de prueba**. Cubren un caso válido (201), varios inválidos (400), sin stock (409), cooperativa o producto inexistente (404), producto de otra cooperativa (409), concurrencia, transiciones y control de acceso. No simulan la base ni el stock: crean datos conocidos en `feria_andina_test` antes de cada test.
- **Prueba de romper el código:** saqué el `FOR UPDATE` de `bloquearProductos` y el test de concurrencia falló con `[201, 500]` en vez de `[201, 409]`: los dos pedidos leían stock 1 y el segundo chocaba con el `CHECK (stock >= 0)`. Con el bloqueo, el segundo espera y recibe 409.
- **Qué mostró la cobertura** (`npm run test:coverage -w api`; reporte en `docs/evidencia/m4-cobertura.txt`):
  - **Antes:** 94,7 % de líneas. Nadie probaba:
    - un body que no es objeto;
    - un comprador que no es objeto o sin nombre;
    - un `productoId` inválido;
    - un `cooperativaId` faltante;
    - el body de cambio de estado vacío;
    - `GET /health`.
    
    Sumé esos tests (commit `23fc305`).
  - **Después:** 99,4 % de líneas y 96,1 % de ramas. Queda sin cubrir:
    - el `ROLLBACK` que falla (la conexión se cae en medio de una transacción);
    - dos ramas defensivas de `crearPedido` que no pueden pasar si la base responde bien.
    
    Lo acepto: provocarlos exige simular la base, y el manual dice que no hay que perseguir el 100 %.
  - Quedaron fuera de la medición `index.ts` y `crearTokenCooperativa.ts`: son puntos de entrada que solo conectan con la base real, y se prueban ejecutándolos (el comando del token lo probé contra una base de desarrollo).

## Refactors
**Diagnóstico de la IA** sobre `web/src/catalogo/catalogoSlice.ts`, sin cambiar nada:
1. **Mezcla responsabilidades:** el validador `esProducto` vive dentro del archivo del slice. `AGENTS.md` pide un archivo por función.
2. **Duplicación:** la condición que ignora respuestas de pedidos viejos está copiada en `fulfilled` y en `rejected`.
3. **String mágico:** la ruta `'/api/productos'` está escrita dentro del thunk.
4. **El mismo `rejectWithValue(MENSAJE_ERROR_CATALOGO)` repetido** para dos errores distintos.

Apliqué el 1 y el 2. Descarté el 3, porque es un único uso y una constante no suma claridad todavía. También descarté el 4: al usuario no le sirve distinguir "la API falló" de "la respuesta vino rara"; el mensaje es el mismo a propósito.

Además, antes de implementar pedidos encontré otro smell en `validarConsultaProductos.ts`: la conversión de ids estaba encerrada ahí y pedidos la necesitaba. La extraje **antes** del feature, en su propio commit, para no duplicar código.

| Smell | Archivo | Commit |
|---|---|---|
| Lógica reutilizable encerrada en un archivo (habría terminado duplicada) | `api/src/productos/validarConsultaProductos.ts` → `api/src/validaciones/aEnteroPositivo.ts` | `7638dde` |
| Mezcla de responsabilidades (validador dentro del slice) | `web/src/catalogo/catalogoSlice.ts` → `esProducto.ts` | `891f385` |
| Duplicación (chequeo de respuesta vigente) | `web/src/catalogo/catalogoSlice.ts` | `5d3a75a` |

En los tres, los tests existentes pasaron **sin cambios**: 17 de productos y 14 de la web. Para el segundo refactor de la web comprobé que el test "ignora la respuesta de un pedido viejo" falla si `esDelPedidoActual` devuelve siempre `true`.

## Code review (PR: https://github.com/lucastinte/feria-andina/pull/1)
Revisé con IA mi PR del M3 (catálogo), con el prompt del manual: el diff más `AGENTS.md`, foco en bugs, casos borde sin test, seguridad y reglas del repo, sin estilo. Cada observación que se podía probar la verifiqué antes de dar el veredicto.

| Comentario de la IA | Veredicto | Motivo |
|---|---|---|
| `manejarErrores.ts`: un body con JSON mal formado responde 500, como si fallara el servidor | 🟢 Correcto | Lo reproduje: `{"cooperativaId": 1,` → 500. Corregido con test en `195a6e4` (ahora 400) |
| `app.ts`: la cabecera `X-Powered-By: Express` anuncia qué servidor usamos | 🟢 Correcto | Menor, pero gratis de arreglar. Corregido con test en `195a6e4` |
| `catalogoSlice.ts`: el validador `esProducto` está mezclado con el slice | 🟢 Correcto | Regla de `AGENTS.md`. Refactor `891f385` |
| `listarProductos.ts`: `Number(fila.precio)` puede perder precisión con montos grandes | 🔴 Incorrecto | `NUMERIC(12,2)` llega como máximo a 9.999.999.999,99, o sea 12 cifras, y un `number` guarda 15 sin perder nada. Lo verifiqué: `Number('9999999999.99')` vuelve exacto |
| `validarConsultaProductos.ts`: `pagina` sin máximo, un `OFFSET` gigante puede tumbar la base | 🔴 Incorrecto | Probé `pagina=2147483647` contra PostgreSQL: responde 200 `[]` en 8 ms, porque la base corta cuando se acaban las filas |
| Sumar el paquete `cors` para que el front pueda llamar a la API | 🔴 Incorrecto | El front llega por el mismo origen (proxy de Vite y mismo dominio en producción). Habilitar CORS abriría la API a otros sitios y suma una dependencia sin necesidad |
| `GET /productos` con una cooperativa inexistente debería responder 404 | 🟡 Discutible | Ya lo decidimos en el M3 (decisión 8): 200 con lista vacía, porque la consigna no lo pide y cuesta una consulta. Lo retomamos si el front necesita distinguirlo |
| `productosRutas.test.ts`: `expect(texto).not.toContain('7')` es frágil | 🟡 Discutible | Hoy funciona y sí detecta la inyección (falló en la prueba de romper del M3). Pero fallaría por error si el SQL tuviera un 7. Queda como mejora para otro PR |
| `index.ts`: no cierra el pool de conexiones al apagar el servidor | 🟡 Discutible | No afecta al MVP; lo vemos con el deploy en el M5 |

- **Mi observación (la IA no la hizo):** el catálogo solo muestra la **página 1 de la cooperativa 1**. `App.tsx` fija `cooperativaId={1}` y `Catalogo` nunca pide otra página, así que una cooperativa con más de 20 productos no puede mostrar el resto, aunque el endpoint sí pagina. La IA no lo vio porque cada archivo está bien por separado: el problema es de producto, no de código. Hace falta un selector de cooperativa y botones de página.

## Seguridad
- **npm audit:** 0 vulnerabilidades. Antes de instalar `@vitest/coverage-v8` verifiqué en npm que es el paquete oficial del repo `vitest-dev/vitest` y usé la misma versión que vitest (5.1.2).
- **Secretos:**
  - Revisé **todo el historial** (`git log --all -p`) buscando URLs de base con contraseña, claves, tokens y llaves privadas: solo aparecen los ejemplos `USUARIO:CLAVE` de `.env.example`.
  - Ningún `.env` se commiteó nunca: solo `api/.env.example`, que no tiene valores reales.
  - Los tokens de los tests son falsos (`token-de-prueba-cooperativa-1`) y en la base solo se guarda su hash.
- **Revisión OWASP Top 10:2025 de los endpoints:**

| Riesgo | Qué encontré | Estado |
|---|---|---|
| A01 · Broken Access Control | `GET /pedidos/:id` mostraba el nombre y el **teléfono del comprador** a cualquiera, y `PATCH /pedidos/:id/estado` dejaba **cancelar cualquier pedido**. Los ids son seguidos (1, 2, 3…), así que se recorrían todos | Corregido (`53b07ad`) |
| A02 · Security Misconfiguration | Cabecera `X-Powered-By: Express` | Corregido (`195a6e4`) |
| A10 · Mishandling of Exceptional Conditions | Un JSON roto respondía 500. Crear un pedido ya usaba una transacción: si algo falla, no queda stock descontado | Corregido (`195a6e4`) |
| A05 · Injection | Todo el SQL es parametrizado (`$1`, `$2`…), incluido `ANY($1::int[])` | Sin hallazgos |
| A03 · Supply Chain | `npm audit` limpio; la dependencia nueva verificada | Sin hallazgos |

- **Vulnerabilidad corregida:** control de acceso roto en pedidos (**categoría OWASP: A01 · Broken Access Control**).
  - **Cómo se aprovechaba:** con `curl /pedidos/1`, `/pedidos/2`… se obtenían los nombres y teléfonos de todos los compradores, y con un `PATCH` se cancelaban pedidos de otras cooperativas.
  - **El fix:**
    - Cada cooperativa se identifica con `Authorization: Bearer <token>`. El token se genera con `npm run token:cooperativa -w api -- <id>` y en la base se guarda solo su hash SHA-256.
    - El SQL filtra por `cooperativa_id` de quien pide (`WHERE id = $1 AND cooperativa_id = $2`).
    - Un pedido ajeno responde **404** y no 403, así no se confirma que existe.
- **Test que lo demuestra:** el bloque "Control de acceso (OWASP A01)" de `pedidosRutas.integracion.test.ts`. Primero escribí los tests y los corrí contra el código sin fix: **5 fallaron** (respondía 200 donde tenía que responder 401 o 404). Después del fix pasan los 6. La salida de antes y después está en `docs/evidencia/m4-fix-control-de-acceso.txt`.
- **Regla nueva en `AGENTS.md`:** todo endpoint con datos de una cooperativa exige su token y filtra por `cooperativa_id` en el SQL; un recurso ajeno responde 404 y lleva el test "otra cooperativa → 404". También sumé reglas de transacciones, tests de integración contra la base de prueba y "test del ataque antes del fix".

## Cómo correr todo
```
createdb feria_andina_test   # una sola vez; en api/.env: TEST_DATABASE_URL=postgresql://…/feria_andina_test
npm test                     # 114 tests de la API + 14 de la web
npm run test:coverage -w api
```
Sin `TEST_DATABASE_URL`, los 30 tests de integración se saltean y el resto corre igual.
