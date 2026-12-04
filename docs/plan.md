# Plan de trabajo · Feria Andina

MVP para la cooperativa «Manos de la Quebrada» (Rosa Vilte): dejar de perder pedidos, controlar el stock y ver qué se vende. Entrega: viernes 4/12/2026, 23:59.

## Equipo y roles
| Persona | Rol(es) | Herramienta de IA principal |
|---|---|---|
| Lucas Tinte Maizares | Tech lead, Front, Back, QA, DevOps y Bitácora (equipo de una persona) | Claude (Anthropic); Copilot en la comparación del M1 |

Con una sola persona, la revisión que en un equipo haría otra persona la hace un segundo paso con IA más mi revisión de cada propuesta (🟢 aceptar / 🟡 ajustar / 🔴 descartar). Queda en las bitácoras de cada módulo.

## Backlog priorizado
| # | Historia (link al issue) | Estimación | Responsable | Sprint |
|---|---|---|---|---|
| 1 | [RF3 · El comprador arma y confirma un pedido sin pasar el stock](https://github.com/lucastinte/feria-andina/issues/7) | L | Lucas | 1 (API) y 2 (pantallas) |
| 2 | [RF4 · La cooperativa cambia el estado: recibido → preparado → entregado](https://github.com/lucastinte/feria-andina/issues/8) | S | Lucas | 1 (API) y 2 (estados del brief y pantallas) |
| 3 | [RF1 · Login con dos roles](https://github.com/lucastinte/feria-andina/issues/5) | M | Lucas | 2 |
| 4 | [RF2 · ABM de productos con stock](https://github.com/lucastinte/feria-andina/issues/6) | M | Lucas | 1 (listado) y 2 (alta, edición y baja) |
| 5 | [RF5 · Panel de ventas por producto y por mes](https://github.com/lucastinte/feria-andina/issues/9) | M | Lucas | 2 |
| 6 | [Pipeline en verde en main que bloquee PRs rotos](https://github.com/lucastinte/feria-andina/issues/10) | S | Lucas | 1 (workflow) y 2 (main) |

Orden: primero lo que resuelve el problema de Rosa (pedidos con stock y su estado), después quién puede hacer qué (login y ABM) y al final el panel de ventas.

## Sprints
- **Sprint 1 (27/11 al 3/12):** repo y reglas para la IA (M1), diseño de la API de pedidos (M2), catálogo (M3), pedidos con transacciones, tests y seguridad (M4), pipeline, README, OpenAPI y CHANGELOG (M5).
- **Sprint 2 (4/12):** login con dos roles, ABM de productos, estados del brief, panel de ventas, pantallas para celular, recorrido completo, documentación y merge a `main`.

## Acuerdos del equipo
- Ramas: `feat/<tema>` (por ejemplo `feat/catalogo`, `feat/mvp-m6`), un PR por módulo hacia `main`.
- Todo PR lleva descripción con qué cambia, por qué, cómo probarlo y riesgos (`/describir-pr`) y un code review con veredicto por comentario.
- Nadie mergea con `npm run check` en rojo; con el pipeline andando, nadie mergea con el check en rojo.
- Antes de commitear: `npm run check` (lint, tipos, tests y build).
- Commits con Conventional Commits en español; cada cambio visible suma una línea al CHANGELOG.
- Seguimiento: revisión diaria del tablero de issues y de las bitácoras.

## Riesgos y cómo los manejamos
| Riesgo | Qué hacemos si pasa |
|---|---|
| GitHub Actions bloqueado por facturación de la cuenta (pasó desde el 2/12) | Los mismos pasos corren en local con `npm run check`; se pidió a soporte que levante el bloqueo; la regla de rama se activa en cuanto corra |
| La IA propone una dependencia incompatible o innecesaria | Se verifica en npm (versión, repo oficial, peer dependencies) antes de instalar; pasó con `typescript-eslint` y TypeScript 7 |
| Tests que pasan sin probar nada | Se rompe el código a propósito y se confirma que el test falla |
| Datos de una cooperativa visibles para otra | Todo endpoint con datos de una cooperativa filtra por `cooperativa_id` y tiene su test "otra cooperativa → 404" |
| Poco tiempo para el sprint 2 | Alcance cerrado al brief: pagos, envíos, notificaciones y app nativa quedan como próximos pasos |
