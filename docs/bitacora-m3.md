# Bitácora M3 · Catálogo de Feria Andina

## Herramienta usada
Claude (Anthropic) trabajando directo en el repo, con las reglas de `AGENTS.md`. Le pedí código, tests y documentación juntos (tema 4 del manual), tomando como punto de partida los prompts y el código de ejemplo del manual. Revisé cada propuesta con las tablas del manual antes de commitearla. El endpoint lo probé además contra un PostgreSQL 16 real con `api/db/esquema.sql` y `api/db/datos-ejemplo.sql`; la captura del catálogo funcionando está en `docs/evidencia/m3-catalogo.png`.

Dependencias nuevas (decisión del equipo, no de la IA): `pg` para PostgreSQL; `supertest` para los tests del endpoint; `@reduxjs/toolkit` y `react-redux` para el slice; `@testing-library/react` y `jsdom` para los tests de componentes. Todas las pide la consigna; `jsdom` hace falta para que Testing Library tenga un DOM donde renderizar.

Commits del catálogo, en la rama `feat/catalogo`:
- `feat(api): agregar GET /productos con validación y SQL parametrizado`
- `docs: documentar el endpoint GET /productos`
- `feat(web): agregar catálogo con slice de Redux, Catalogo y TarjetaProducto`

## Decisiones sobre el código de la IA

### 1. El slice terminaba con `export default catalogoSlice.reducer`
- Decisión: 🟡 ajustar
- Por qué: `AGENTS.md` dice "solo exports con nombre; no `export default`". El resto del slice estaba bien: `createAsyncThunk` y los tres estados (cargando, listo, error).
- Qué cambié: `export const catalogoReducer = catalogoSlice.reducer`, y el store lo importa con ese nombre.

### 2. La consulta traía `categoria`, que el front no usa
- Decisión: 🟡 ajustar
- Por qué: la consigna pide traer solo las columnas que usa el front. La tarjeta muestra nombre, precio y stock; `categoria` era un dato de más en cada respuesta.
- Qué cambié: `SELECT id, nombre, precio, stock`. Además ordené por `nombre, id` y no solo por `nombre`: si dos productos se llaman igual, el orden queda fijo y la paginación no repite ni saltea productos.

### 3. La validación con `Number.isInteger(Number(req.query.cooperativaId))`
- Decisión: 🟡 ajustar
- Por qué: deja pasar valores que no son ids razonables. Con `cooperativaId=99999999999`, PostgreSQL falla con `value "99999999999" is out of range for type integer` y la API respondía **500** en lugar de 400. Lo comprobé contra la base real. También aceptaba cosas como `1e3`.
- Qué cambié: `validarConsultaProductos.ts` acepta solo dígitos (`/^[1-9]\d*$/`) y hasta 2147483647, el máximo de un INTEGER. Si `cooperativaId` falta, el mensaje es "cooperativaId es obligatorio"; si es inválido, "cooperativaId inválido". Hay un test para cada caso: texto, 0, negativo, decimal, intento de inyección, número gigante y parámetro repetido.

### 4. El precio llegaba como texto
- Decisión: 🟡 ajustar
- Por qué: con la base real, node-postgres devuelve las columnas `NUMERIC` como texto (`"45000.00"`), no como número. El código de la IA lo pasaba tal cual al front, que espera un `number`.
- Qué cambié: `listarProductos.ts` convierte cada fila con `Number(...)`. El test del caso válido le da a la base falsa el precio como texto, igual que la base real, y comprueba que la API responda `45000`.

### 5. El thunk hacía `return (await res.json()) as Producto[]`
- Decisión: 🟡 ajustar
- Por qué: el `as` le dice a TypeScript "confiá en mí" sin comprobar nada. Si la API cambia la forma de la respuesta, el error aparece lejos, adentro de la tarjeta.
- Qué cambié: la respuesta se guarda como `unknown` y se valida con `esProducto`. Si no tiene la forma esperada, o la API responde un error, el thunk usa `rejectWithValue` con el mensaje "No pudimos cargar el catálogo.".

### 6. El `Catalogo` no cubría todos los casos
- Decisión: 🟡 ajustar
- Por qué: con una cooperativa sin productos se veía una grilla vacía sin explicación. Además, si cambiaba la cooperativa rápido, la respuesta del pedido viejo podía llegar después y pisar a la nueva.
- Qué cambié: agregué el mensaje "Esta cooperativa todavía no tiene productos.". El slice guarda el `requestId` del pedido en curso e ignora las respuestas viejas, y el `useEffect` cancela el pedido anterior con `abort()`. Las dependencias `[dispatch, cooperativaId]` estaban bien (🟢).

### 7. Consultas parametrizadas, keys y hooks tipados
- Decisión: 🟢 aceptar
- Por qué: todos los valores van como `$1`, `$2`, `$3`; la lista usa `key={producto.id}`; `Catalogo` usa `useAppSelector` y `useAppDispatch`; los estilos van con CSS Modules. Respeta el manual y `AGENTS.md`.
- Qué cambié: nada.

### 8. Responder 404 si la cooperativa no existe
- Decisión: 🔴 descartar (por ahora)
- Por qué: la tabla del manual lo menciona, pero hace falta una consulta extra en cada pedido y la consigna no lo pide. Para el MVP, una cooperativa sin productos o inexistente responde 200 con una lista vacía.
- Qué cambié: nada. Queda anotado en `docs/api-productos.md` que la lista puede venir vacía.

## Prueba de los tests
Rompí el código a propósito cuatro veces, corrí los tests y después lo volví a dejar como estaba. Salida completa en `docs/evidencia/m3-romper-el-codigo.txt`.

| Qué rompí | Qué test falló |
|---|---|
| `TarjetaProducto` muestra el precio aunque el stock sea 0 | "sin stock, muestra «Sin stock» y no muestra precio ni cantidad" |
| La consulta pega `cooperativaId` dentro del SQL con `${}` | "pasa los valores como parámetros y trae solo las columnas del front" y "pagina de a 20" |
| El `useEffect` de `Catalogo` deja de depender de `cooperativaId` | "vuelve a pedir los productos cuando cambia la cooperativa" |
| La validación vuelve a aceptar números gigantes | "responde 400 si cooperativaId es 99999999999" |

En los cuatro casos el test falló por la razón correcta, así que los tests prueban comportamiento y no solo que el código corre.

## Lo que sumaría al AGENTS.md
- La base es **PostgreSQL**. Los ids son `INTEGER`: validalos como enteros positivos, solo dígitos y hasta 2147483647, y respondé 400 si no lo son.
- node-postgres devuelve `NUMERIC` como texto: convertí a número antes de responder.
- Nunca pegues datos del usuario en el SQL. Si hay que elegir una columna (por ejemplo para ordenar), usá una lista blanca.
- Los datos que usan varias pantallas van en Redux y se leen con `useAppSelector` y `useAppDispatch` de `web/src/hooks.ts`.
- Los tests de componentes llevan `// @vitest-environment jsdom` y buscan por rol o por texto. Después de generar un test, rompé el código a propósito y confirmá que falla.

Pendiente: en `docs/api-pedidos.md` (M2) los `id` figuran como `string`. Con PostgreSQL y `SERIAL` son números; hay que alinearlo antes de implementar los pedidos.
