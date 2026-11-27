# Comparativa M1 · calcularTotal

> Prompt exacto usado en ambas: [`docs/prompt-m1.md`](prompt-m1.md). Evidencia en [`docs/evidencia/`](evidencia/).
> Los campos marcados con ✏️ se completan después de correr la Herramienta B.

## Herramientas usadas
- **Herramienta A: Claude Code** (Claude Opus 5.5) — rama `ia/claude-code`
- **Herramienta B: GitHub Copilot, modo agente en VS Code** ✏️ (modelo: ___) — rama `ia/copilot`

## Comparación
| Criterio | Herramienta A · Claude Code | Herramienta B · Copilot ✏️ |
|---|---|---|
| Tiempo hasta una versión aceptable | Primera versión con tests en verde en **~10 s** (19:33:20 → 19:33:30). Versión aceptable (revisada, 13 tests) a los **~1 min 07 s** (19:34:27). | |
| Correcciones necesarias | **1 ronda, 3 problemas**: descuento fuera de 0–1 aceptado, `NaN`/precio negativo sin validar, redondeo con error de coma flotante. Ver commit `41b9ef4`. | |
| Tests (¿pasan? ¿cubren casos borde?) | v1: **3/3 pasan**, pero solo cubren lo que pedía el prompt. Con los tests de casos borde: **8 de 13 fallan** contra v1 ([evidencia](evidencia/claude-code-v1-casos-borde.txt)). v2: **13/13 pasan** + `typecheck` OK ([evidencia](evidencia/claude-code-v2-tests.txt)). | |
| Fidelidad a AGENTS.md | Alta en la forma: export con nombre, sin `any`, test al lado del archivo, mensajes en español, redondeo solo al final, sin dependencias nuevas, corrió tests y tipos. **Parcial en v1** en la regla "validá las entradas": validó solo la cantidad negativa (lo literal del prompt). | |
| Estructura y legibilidad | Interfaz `ItemCarrito` exportada y documentada; en v2 separó `validarItem` y `redondearA2Decimales`. | |

### Fragmento clave: el bug de redondeo de la v1

```ts
// v1 (aceptada por los 3 tests del prompt, pero incorrecta)
return Math.round(total * 100) / 100;   // 1.005 → 1   ·  10.075 → 10.07

// v2 (corregida)
return Number(`${Math.round(Number(`${valor}e2`))}e-2`);   // 1.005 → 1.01 · 10.075 → 10.08
```

Salida de la sonda contra la v1 ([`sonda-casos-borde.ts`](evidencia/sonda-casos-borde.ts)):

```text
descuento 15 (quiso decir 15%)       → -14000
cantidad NaN                         → NaN
precio 1.005 x1 (esperado 1.01)      → 1
```

## Qué acepté, qué corregí y por qué

**Acepté**
- La firma `calcularTotal(items: ItemCarrito[]): number` y la interfaz `ItemCarrito` exportada: tipa bien y se puede reutilizar en el componente del carrito.
- Los 3 tests pedidos: son claros y el de descuento explica la cuenta en un comentario (1500 × 2 − 10 % = 2700).
- Que acumule sin redondear y redondee solo al final, como pide `AGENTS.md`.

**Corregí**
1. **Descuento fuera de 0–1 → `Error("Descuento inválido")`.** El prompt dice que va de 0 a 1 pero no qué hacer si no. La v1 aceptaba `15` (alguien que cargó "15 %") y devolvía un total de **−14000**. En un carrito real eso es plata negativa.
2. **Precio negativo y valores no finitos (`NaN`, `Infinity`) → error.** La v1 hacía `NaN < 0`, que da `false`, así que el `NaN` pasaba y el total salía `NaN`. `AGENTS.md` pide validar en el borde de la función, y la v1 solo lo hizo para lo que el prompt mencionaba.
3. **Redondeo.** `Math.round(x * 100) / 100` falla con medios centavos porque `1.005 * 100 = 100.49999…`. Lo cambié por redondeo con notación exponencial y lo fijé con un test.

Cada corrección tiene su test, escrito **antes** del arreglo y visto en rojo (TDD).

## Un caso borde que el prompt no contemplaba
**El descuento escrito como porcentaje en lugar de fracción** (`descuento: 15` en vez de `0.15`). Es el error más probable de un vendedor o de un formulario mal mapeado, y la v1 lo convertía en un total negativo sin avisar. Ahora lanza `"Descuento inválido"` y hay tests para `1.5`, `15`, `-0.2` y `NaN`. También quedan aceptados los extremos `0` y `1`.

Una decisión que dejé abierta para el equipo: **cantidades con decimales** (`cantidad: 0.5`). Hoy se aceptan, porque en la feria se vende por peso (medio kilo de quinoa). Si el catálogo es solo por unidad, habría que exigir `Number.isInteger`.

## Para qué tarea usaría cada herramienta
- **Claude Code:** tareas que tocan varios archivos o que necesitan correr comandos y repetir hasta que los tests pasen (scaffolding, refactors, agregar una feature con tests). Corre `npm test` y `typecheck` solo, y deja commits ordenados. Su punto flojo: resolvió el prompt **al pie de la letra**, así que la revisión de casos borde la tengo que pedir o hacer yo.
- **Copilot:** ✏️ _(completar con lo observado; por ejemplo: autocompletado mientras escribo, funciones chicas dentro del archivo abierto, explicar código seleccionado…)_

## Reflexión
- **¿Qué regla de AGENTS.md cambió más la respuesta?** "Solo exports con nombre" y "tests al lado del archivo con `.test.ts`" se cumplieron sin pedirlo. La regla "validá las entradas en el borde" **no** cambió la primera versión: el prompt específico pesó más que la regla general.
- **¿Cuándo sentí que la herramienta decidía por mí?** Al elegir el redondeo (`Math.round`) y al aceptar cantidades con decimales. Ninguna de las dos estaba en el prompt, y la herramienta no avisó que eran decisiones.
- **¿Qué haría distinto si la tarea fuera diez veces más grande?** Dividirla en pasos chicos con un commit cada uno. Escribir primero los casos borde en el prompt (o en un test que falle). Pedirle a la IA un plan antes de que escriba código. Revisar cada diff en lugar del resultado final.
