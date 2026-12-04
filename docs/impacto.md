# Impacto de la IA · Feria Andina

Cómo medimos: para cada tarea, el tiempo **sin IA** es una estimación mía antes de arrancar, de cuánto me llevaría a mano. El tiempo **con IA** es el real, sacado de la hora del primer pedido a la IA y del commit (historial de git y del chat), contando también la revisión y el retrabajo. La calidad se mide con tests y con los bugs que aparecieron después. Incluye tareas donde la IA ayudó y tareas donde no.

> Las estimaciones "sin IA" son mías y aproximadas; los tiempos "con IA" salen de los horarios de los commits.

## Tareas medidas
| # | Tarea | Sin IA (estimado) | Con IA (real) | Calidad | Retrabajo | ¿Valió la pena? |
|---|---|---|---|---|---|---|
| 1 | M3 · `GET /productos` + catálogo en la web (Redux, 2 componentes, tests) | 4 h | ~45 min | 26 tests; 0 bugs después. Romper el código a propósito hizo fallar 3 tests | 🟡 2 ajustes: un id gigante daba 500 y el precio llegaba como texto | **Sí.** El primer borrador funcionaba pero no cubría los bordes; las reglas de AGENTS.md que sumé después evitaron repetirlos |
| 2 | M4 · Fix de control de acceso en pedidos (OWASP A01) | 2 h | ~20 min | 5 tests que reproducían el ataque (200) y pasan con el fix (404) | 🔴 El código original, generado con IA desde mi contrato del M2, no pedía identificarse: cualquiera cancelaba pedidos ajenos | **Sí, con cuidado:** la IA implementó el contrato al pie de la letra, incluido el agujero. La revisión de seguridad lo encontró antes de llegar a `main` |
| 3 | M5 · Lint del proyecto | 1 h | ~25 min (10 perdidos) | Biome detecta `any` y dependencias de efectos puestos a propósito | 🔴 Descartada la primera propuesta: `typescript-eslint` no soporta TypeScript 7 | **Parcial.** La IA no chequeó compatibilidad; lo encontré con `npm view … peerDependencies` |
| 4 | M5 · README verificado en una carpeta limpia | 1 h 30 | ~30 min | Segunda pasada en una carpeta vacía: todos los pasos andan | 🟡 El borrador tenía 5 pasos que fallaban (comando inexistente, URL con 404, faltaban requisitos) | **Sí, pero solo verificándolo.** Un README "lindo" sin probar habría engañado al primer compañero |
| 5 | M5 · Pipeline de GitHub Actions | 2 h | ~15 min el YAML + ~1 h de reintentos | En local, el mismo `npm run check` pasa y falla si rompo un test | ⛔ El pipeline nunca corrió: la cuenta de GitHub está bloqueada por facturación | **No en lo que importaba.** La IA escribió el YAML rápido, pero no puede destrabar la cuenta; perdí tiempo en reintentos |
| 6 | M6 · Login con dos roles en la API (claves, sesiones, roles) | 6 h | ~35 min | 12 tests de integración (clave mal, sesión vencida, rol equivocado, registro duplicado) | 🟢 Sin retrabajo de lógica; 🔴 descarté borrar productos con `DELETE` (rompía el historial) → baja lógica | **Sí.** Sin dependencias nuevas (`scrypt` de Node) y con los casos de seguridad cubiertos desde el principio |
| 7 | M6 · Pantallas del MVP (tienda, carrito, panel de la cooperativa) + recorrido en celular | 8 h | ~45 min | 28 tests en la web + recorrido automático de punta a punta en 390 px | 🟡 El recorrido encontró 2 bugs: página más ancha que el celular y stock viejo después de un pedido | **Sí.** El recorrido automático con chequeo de ancho fue lo que encontró los bugs, no la generación de código |
| 8 | M6 · Datos de ejemplo para la demo | 30 min | ~10 min | Consulta que compara cada total con sus ítems: 0 filas | 🟡 El borrador tenía un producto de otra cooperativa en un pedido y un total mal sumado | **Sí, revisándolo:** los datos falsos parecen correctos a simple vista |

**Totales (tareas 1 a 8):** ~25 h estimadas sin IA contra ~5 h reales con IA, retrabajo incluido. De 8 tareas: 1 sin retrabajo, 4 con ajustes (🟡), 2 con una propuesta descartada (🔴) y 1 donde la IA no destrabó el problema (⛔).

## Errores típicos de la IA que encontramos
- Implementa el diseño tal cual, incluidos sus agujeros (control de acceso del M4).
- Propone dependencias sin chequear que sean compatibles (`typescript-eslint` con TS 7).
- Documentación que suena bien pero no se probó (README del M5).
- Casos borde de datos reales: ids gigantes, `NUMERIC` como texto, horario de Jujuy contra UTC al agrupar por mes.
- Datos de ejemplo incoherentes.
- UI que se ve bien en la computadora y se desborda en el celular.

## Conclusión
La IA rinde mucho para escribir código con un patrón claro (endpoints, slices, tests, OpenAPI): las tareas bajaron de horas a minutos. El valor real apareció cuando la combiné con verificaciones que no dependen de ella: tests de integración contra PostgreSQL, romper el código a propósito, seguir el README en una carpeta vacía y el recorrido automático en un celular. Las 7 fallas de la tabla las encontraron esas verificaciones, no la IA revisándose a sí misma.

Donde no ayudó: problemas fuera del código, como la cuenta de GitHub bloqueada por facturación, y decisiones de producto (por ejemplo, mantener "cancelado" aunque el brief no lo pide). Para seguir: sumar cada error repetido como regla en `AGENTS.md` (ya pasó con SQL, ids, control de acceso y pipeline) y no mergear nada que no haya pasado por `npm run check`.
