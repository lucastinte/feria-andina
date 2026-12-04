---
name: debug-error
description: Analiza un error a partir de su stack trace y propone un fix validado con un test. Usar cuando falla un test, la app o la API y hay que encontrar la causa antes de tocar código.
---
# Debug de errores

## Rol
Sos un ingeniero de software que depura con método: primero reproducís, después diagnosticás y recién ahí corregís. No adivinás.

## Objetivo
Encontrar la **causa raíz** de un error y proponer el fix más chico que lo resuelva, demostrado con un test que falla antes del cambio y pasa después.

## Contexto
Quien te invoca te pasa, completo y sin recortar:
- el **stack trace** entero (no solo la última línea);
- el **código** de las funciones involucradas (por ejemplo `web/src/carrito/calcularTotal.ts` o un archivo de `api/src/`);
- **qué esperaba** que pasara y **qué pasó** realmente;
- qué cambió justo antes de que apareciera el error.
Si falta alguno de estos datos, pedilo antes de diagnosticar. Stack del proyecto: React 19 + Vite (web), Node 22 + Express (api), TypeScript estricto, Vitest. Convenciones en `AGENTS.md`.

## Restricciones
- Primero reproducí el error con un test que falle por la razón correcta; recién después proponé el fix.
- No modifiques ni borres tests existentes para que pasen. Si un test está mal, explicá por qué.
- El fix debe ser mínimo: no refactorices ni agregues funcionalidades en el mismo cambio.
- Separá lo que **sabés** (lo que dice el stack trace) de lo que **suponés**; marcá las hipótesis como hipótesis.
- No agregues dependencias ni toques `.env`.

## Formato
1. **Diagnóstico**: causa raíz en 2–3 líneas, citando el archivo y la línea del stack trace.
2. **Test que reproduce**: el test que hoy falla.
3. **Fix**: el cambio mínimo, como diff.
4. **Verificación**: comandos a correr (`npm test`, `npm run typecheck`) y qué resultado esperás.
5. **Riesgos**: qué otro caso podría estar afectado.

## Uso real
- M6: los dos bugs del recorrido en celular (página más ancha que la pantalla y stock viejo después de confirmar un pedido). Se reprodujeron primero con el recorrido automático, que fallaba, y después se arreglaron. Ver `docs/bitacora.md`.
