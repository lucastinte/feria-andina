# Bitácora de prompts y decisiones · Feria Andina

Una entrada por decisión importante, de la más nueva a la más vieja. Herramienta: Claude (Anthropic) trabajando en el repo con las reglas de `AGENTS.md`; Copilot en el M1. El detalle de cada módulo está en `docs/bitacora-m2.md` a `docs/bitacora-m5.md`.

## 2026-12-04 · Regla que protege `main` (#10)
- Quién: Lucas
- Qué hicimos: ruleset «Proteger main» en GitHub (Settings → Rules), activo sobre la rama por defecto: no se puede borrar `main`, no se permite force push y el check `test` del pipeline es obligatorio para actualizarla. La IA no pudo crearlo por la API (sin permiso de escritura); lo configuré a mano siguiendo sus pasos.
- Decisión: 🟢 aceptado
- Cómo lo verificamos: la API de GitHub devuelve el ruleset `active` con `required_status_checks: test`, y este mismo PR queda bloqueado mientras el check no pase.

## 2026-12-04 · El catálogo no se actualizaba después de un pedido (#7)
- Quién: Lucas
- Prompt: recorrido completo en un navegador de celular (Playwright) con la skill `debug-error`: reproducir primero, después arreglar.
- Qué propuso la IA: las pantallas pedían el catálogo al entrar y no volvían a pedirlo.
- Decisión: 🟡 ajustado
- Por qué: después de confirmar 3 ponchos, la tarjeta seguía diciendo «Stock: 3» aunque la base tenía 0; el comprador podía intentar un pedido que la API iba a rechazar.
- Cómo lo verificamos: el recorrido automático falló en el paso «el poncho muestra Sin stock»; con el catálogo recargándose al confirmar, pasa.

## 2026-12-04 · La pantalla se desbordaba en el celular (usabilidad)
- Quién: Lucas
- Prompt: el mismo recorrido, con un chequeo de que la página no sea más ancha que la pantalla.
- Qué propuso la IA: inputs con su ancho natural dentro de una grilla.
- Decisión: 🟡 ajustado
- Por qué: en un teléfono de 390 px, el panel de productos medía 478 px; el navegador alejaba el zoom y los botones quedaban corridos.
- Cómo lo verificamos: el chequeo de ancho falla con el CSS viejo y pasa con `width: 100%; min-width: 0` en los inputs; capturas en `docs/evidencia/m6-*.png`.

## 2026-12-04 · Login con dos roles (#5)
- Quién: Lucas
- Prompt (resumido): «Login simple para cooperativa y comprador según el brief, sin dependencias nuevas, siguiendo AGENTS.md».
- Qué propuso la IA: tabla de usuarios con rol, claves con `scrypt` de Node, sesiones con token cuyo hash se guarda en la base, y que vencen a los 7 días; borrar el comando `token:cooperativa` del M4.
- Decisión: 🟢 aceptado
- Por qué: no suma dependencias, nunca guarda claves ni tokens en texto y reemplaza el token manual por un login real.
- Cómo lo verificamos: 12 tests de integración: clave mal y email inexistente dan el mismo 401, la clave queda como `scrypt$…`, una sesión vencida o cerrada no sirve, un comprador recibe 403 en rutas de cooperativa.

## 2026-12-04 · Estados del pedido según el brief (#8)
- Quién: Lucas
- Prompt: «Pasá los estados a recibido → preparado → entregado».
- Qué propuso la IA: renombrar y dejar `cancelado` desde recibido o preparado.
- Decisión: 🟡 ajustado (decisión del equipo)
- Por qué: el brief pide ese orden; mantuvimos cancelar porque si se acaba un producto la cooperativa necesita anular el pedido y devolver el stock.
- Cómo lo verificamos: test de las 16 combinaciones de estados y test de integración de la transición prohibida (entregado → recibido = 409).

## 2026-12-04 · Borrar un producto (#6)
- Quién: Lucas
- Prompt: «DELETE /productos/:id para la cooperativa dueña».
- Qué propuso la IA: un `DELETE FROM productos`.
- Decisión: 🔴 descartado → baja lógica (`activo = false`)
- Por qué: los ítems de pedidos viejos apuntan al producto; borrarlo rompía la integridad o perdía el historial de ventas.
- Cómo lo verificamos: test de integración: después de la baja, el producto no se lista ni se puede pedir, pero el pedido viejo sigue mostrando «Poncho de llama».

## 2026-12-04 · Panel de ventas por mes (#9)
- Quién: Lucas
- Prompt: «Ventas por producto y por mes, sin cancelados».
- Qué propuso la IA: agrupar por `date_trunc('month', creado_en)`.
- Decisión: 🟡 ajustado
- Por qué: la base guarda en UTC; un pedido del 30/11 a las 23:30 en Jujuy figuraba en diciembre. Se agrupa `AT TIME ZONE 'America/Argentina/Jujuy'`.
- Cómo lo verificamos: test con dos pedidos separados una hora alrededor de la medianoche de Jujuy: uno cae en noviembre y otro en diciembre.

## 2026-12-04 · Datos de ejemplo para la demo
- Quién: Lucas
- Qué propuso la IA: un `datos-ejemplo.sql` con pedidos de varios meses.
- Decisión: 🟡 ajustado
- Por qué: el borrador traía un ítem de la otra cooperativa dentro de un pedido y un total que no coincidía con sus ítems.
- Cómo lo verificamos: una consulta que compara cada total con la suma de sus ítems devuelve cero filas.

## 2026-12-04 · El OpenAPI no tenía las rutas nuevas
- Qué pasó: al sumar 9 rutas, el test `openapi.test.ts` (del M5) falló listando exactamente las que faltaban.
- Decisión: 🟢 aceptado el aviso; se documentaron antes de commitear.
- Cómo lo verificamos: validador oficial de OpenAPI 3.1 y el test de rutas en verde.

## 2026-12-03 · Lint con ESLint (M5)
- Qué propuso la IA: ESLint con `typescript-eslint`.
- Decisión: 🔴 descartado → Biome
- Por qué: `typescript-eslint` pide TypeScript `<6.1.0` y el proyecto usa 7.0.2.
- Cómo lo verificamos: `npm view typescript-eslint peerDependencies`; Biome detecta un `any` y una dependencia faltante de `useEffect` puestos a propósito.

## 2026-12-03 · README generado por IA (M5)
- Qué propuso la IA: un README con `npm run test:coverage` en la raíz y la API «en http://localhost:3000».
- Decisión: 🟡 ajustado
- Por qué: al seguirlo en una carpeta vacía fallaron 5 pasos (comando inexistente, URL que daba 404, faltaban Node, PostgreSQL y cómo identificarse).
- Cómo lo verificamos: segunda pasada en otra carpeta vacía, todos los pasos funcionan (`docs/evidencia/m5-readme-verificacion.txt`).

## 2026-12-02 · Control de acceso en pedidos (M4)
- Qué propuso la IA: los endpoints tal como el contrato del M2, sin identificar a la cooperativa.
- Decisión: 🔴 descartado como estaba; se agregó control de acceso (OWASP A01).
- Por qué: cualquiera leía el teléfono del comprador y cancelaba pedidos ajenos probando ids seguidos.
- Cómo lo verificamos: 5 tests que fallaban antes del fix (respondía 200) y pasan después (`docs/evidencia/m4-fix-control-de-acceso.txt`).

## 2026-11-30 · Validación de ids y precios del catálogo (M3)
- Qué propuso la IA: `Number.isInteger(Number(id))` y pasar el precio tal como lo da la base.
- Decisión: 🟡 ajustado
- Por qué: un id gigante hacía fallar PostgreSQL con 500, y `NUMERIC` llega como texto («45000.00»).
- Cómo lo verificamos: tests de 400 para ids gigantes, texto y decimales; test con el precio como texto.

## 2026-11-29 · Un pedido es de una sola cooperativa (M2)
- Quién: Lucas (decisión del equipo, no de la IA)
- Por qué: varias cooperativas pueden tener el mismo producto; cada una prepara y entrega lo suyo.
- Cómo lo verificamos: test 409 «Hay productos que no son de esta cooperativa»; en la web, el carrito empieza de nuevo si se cambia de cooperativa (test del slice).
