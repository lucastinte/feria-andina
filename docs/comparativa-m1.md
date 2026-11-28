# Comparativa M1 · calcularTotal

> Prompt exacto usado en ambas: [`docs/prompt-m1.md`](prompt-m1.md). Evidencia en [`docs/evidencia/`](evidencia/).

## Herramientas usadas
- **Herramienta A: Claude Code** (Claude Opus 5.5) — rama `ia/claude-code`
- **Herramienta B: GitHub Copilot, modo agente en VS Code** (plan Free, modelo *Auto*, que derivó la tarea a **GPT-6 Luna**) — rama `ia/copilot`

Las dos arrancaron desde el mismo commit de `main` (con `AGENTS.md` y `copilot-instructions.md` ya presentes) y recibieron el prompt sin contexto extra.

## Comparación
| Criterio | Herramienta A · Claude Code | Herramienta B · Copilot |
|---|---|---|
| Tiempo hasta la primera versión | **~10 s** (19:33:20 → 19:33:30, según la terminal). | **34 s**, en 10 pasos (según el resumen del chat: *"Completed 10 steps in 34s"*). |
| Tiempo hasta una versión aceptable | **~1 min 07 s**, después de una ronda de revisión con tests de casos borde (commit `41b9ef4`). | No llegó sola: la versión entregada tiene los mismos problemas que la v1 de Claude Code y necesita la misma ronda de correcciones. |
| Correcciones necesarias | **1 ronda, 3 problemas**: descuento fuera de 0–1, `NaN`/precio negativo sin validar y redondeo con error de coma flotante. | **Los mismos 3 problemas.** El redondeo está *a medias*: usó `Number.EPSILON`, que arregla `1.005 → 1.01` pero no `10.075 → 10.07`. |
| Tests (¿pasan? ¿cubren casos borde?) | v1: **3/3 pasan**. Contra la batería de 13 tests de casos borde: **8 fallan**. v2: **13/13** y `typecheck` OK ([v1](evidencia/claude-code-v1-casos-borde.txt), [v2](evidencia/claude-code-v2-tests.txt)). | **3/3 pasan** y `typecheck` OK. Contra la misma batería de 13: **8 fallan, los mismos 8** ([evidencia](evidencia/copilot-v1-tests-y-casos-borde.txt)). Además, el test *"aplica el descuento y redondea el total"* espera `170`, un número entero: **no prueba el redondeo** aunque su nombre lo diga. |
| Fidelidad a AGENTS.md | Export con nombre, sin `any`, test al lado del archivo, mensajes en español, redondeo solo al final, sin dependencias nuevas, corrió tests y tipos. **Parcial** en "validá las entradas" (solo validó lo que pedía el prompt). | **Igual de alta en la forma**: export con nombre, sin `any`, test al lado del archivo, mensajes en español, redondeo al final, corrió `npm test` y `typecheck`. **Igual de parcial** en la validación. Detalles menores: el archivo no termina en salto de línea y usa comillas dobles (Claude Code usó simples; `AGENTS.md` no define el estilo). |
| Calidad de los tests | El test de cantidad negativa usa un carrito con **dos** productos, y solo el segundo es negativo: prueba el "alguna" del prompt. El test de descuento explica la cuenta en un comentario. | El test de cantidad negativa usa **un solo** producto, así que no prueba que detecte el error en medio de un carrito. Verifica el mensaje exacto con `toThrow(new Error(...))`, lo cual está bien. |

### Fragmento clave: el redondeo de cada una

```ts
// Claude Code v1 — falla en 1.005 y en 10.075
return Math.round(total * 100) / 100;                       // 1.005 → 1    · 10.075 → 10.07

// Copilot — arregla un caso y no el otro
return Math.round((total + Number.EPSILON) * 100) / 100;    // 1.005 → 1.01 · 10.075 → 10.07

// Claude Code v2 (corregido) — redondeo con notación exponencial
return Number(`${Math.round(Number(`${valor}e2`))}e-2`);   // 1.005 → 1.01 · 10.075 → 10.08
```

`Number.EPSILON` (≈ 2.2·10⁻¹⁶) es la precisión de los números entre 1 y 2. A partir de 2, el error de coma flotante ya es más grande que EPSILON, así que sumarlo no cambia nada. Por eso arregla `1.005` y no `10.075`. En pesos, casi todos los montos son mayores a 2.

Salida de la [sonda de casos borde](evidencia/sonda-casos-borde.ts) contra las dos primeras versiones:

```text
                                  Claude Code v1   Copilot
descuento 15 (quiso decir 15%)    → -14000         → -14000
descuento -0.2                    → 1200           → 1200
cantidad NaN                      → NaN            → NaN
precio negativo                   → -1000          → -1000
precio 1.005 x1 (esperado 1.01)   → 1              → 1.01
precio 10.075 x1 (esperado 10.08) → 10.07          → 10.07
```

## Qué acepté, qué corregí y por qué

Las correcciones se hicieron en la rama `ia/claude-code`, que es la que se va a integrar. La rama `ia/copilot` queda **sin tocar**, como evidencia de lo que entregó la herramienta.

**Acepté (de las dos)**
- La firma `calcularTotal(items: ItemCarrito[]): number` con la interfaz `ItemCarrito` exportada: las dos herramientas llegaron a la misma, tipa bien y sirve para el componente del carrito.
- Acumular sin redondear y redondear solo al final, como pide `AGENTS.md`.
- De Claude Code, los tests: prueban mejor el "alguna cantidad" del prompt y explican la cuenta.

**Corregí**
1. **Descuento fuera de 0–1 → `Error("Descuento inválido")`.** El prompt dice que va de 0 a 1 pero no qué hacer si no. Las dos versiones aceptaban `15` (alguien que cargó "15 %") y devolvían **−14000**. En un carrito real eso es plata negativa.
2. **Precio negativo y valores no finitos (`NaN`, `Infinity`) → error.** `NaN < 0` da `false`, así que en las dos versiones el `NaN` pasaba y el total salía `NaN`. `AGENTS.md` pide validar en el borde de la función, y ninguna lo hizo más allá de lo literal del prompt.
3. **Redondeo.** Ni `Math.round(x * 100) / 100` (Claude Code) ni el truco de `Number.EPSILON` (Copilot) redondean bien todos los medios centavos. Lo cambié por redondeo con notación exponencial y lo fijé con un test de `1.005` y `10.075`.

**No corregí, pero anoté:** el test de Copilot que dice "redondea el total" con un resultado entero. Un test con nombre engañoso da una falsa sensación de cobertura.

Cada corrección tiene su test, escrito **antes** del arreglo y visto en rojo (TDD).

## Un caso borde que el prompt no contemplaba
**El descuento escrito como porcentaje en lugar de fracción** (`descuento: 15` en vez de `0.15`). Es el error más probable de un vendedor o de un formulario mal mapeado, y **las dos herramientas** lo convertían en un total negativo sin avisar. Ahora lanza `"Descuento inválido"` y hay tests para `1.5`, `15`, `-0.2` y `NaN`. También quedan aceptados los extremos `0` y `1`.

Una decisión que dejé abierta para el equipo: **cantidades con decimales** (`cantidad: 0.5`). Las dos versiones las aceptan, y tiene sentido porque en la feria se vende por peso (medio kilo de quinoa). Si el catálogo fuera solo por unidad, habría que exigir `Number.isInteger`.

## Para qué tarea usaría cada herramienta
Con el mismo prompt, las dos produjeron **prácticamente el mismo código y los mismos errores**. La diferencia no está en la calidad de la primera respuesta, sino en el flujo de trabajo:

- **Claude Code:** tareas que tocan varios archivos o que requieren iterar con la terminal: scaffolding, refactors, una feature con su batería de tests, revisar casos borde y corregir hasta que todo pase. Fue más rápido y sus tests fueron un poco mejores.
- **Copilot (modo agente):** tareas chicas y acotadas dentro del editor que estoy usando: una función, un test, explicar o completar código del archivo abierto. Está integrado en VS Code, muestra cada paso y pide permiso antes de correr comandos, lo que facilita revisar mientras trabaja. Con el plan Free no se puede elegir el modelo, y eso es un límite para tareas más delicadas.

**Para las dos:** el prompt literal produce código literal. Los casos borde hay que pedirlos explícitamente o escribirlos primero como tests.

## Reflexión
- **¿Qué regla de AGENTS.md cambió más la respuesta?** Las reglas de forma se cumplieron en las dos herramientas sin pedirlo: "solo exports con nombre", "tests al lado del archivo con `.test.ts`", "mensajes en español" y "correr tests y typecheck". En cambio, "validá las entradas en el borde" **no cambió la respuesta de ninguna**: el prompt específico pesó más que la regla general. Además, las dos eligieron estilos de comillas distintos porque `AGENTS.md` no dice nada al respecto. Conviene sumar Prettier y una regla de formato.
- **¿Cuándo sentí que la herramienta decidía por mí?** En el redondeo. Cada una eligió una técnica distinta (`Math.round` y `Number.EPSILON`), las dos con fallas, y ninguna avisó que era una decisión con riesgos. También al aceptar cantidades con decimales sin preguntar. Copilot, además, eligió el modelo por mí (*Auto → GPT-6 Luna*).
- **¿Qué haría distinto si la tarea fuera diez veces más grande?** Dividirla en pasos chicos con un commit cada uno. Escribir primero los casos borde en el prompt o en tests que fallen. Pedirle a la IA un plan antes de que escriba código. Revisar cada diff en lugar del resultado final. Y tener una batería de tests común, como la de esta comparativa, para medir a cualquier herramienta con la misma vara.
