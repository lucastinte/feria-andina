# Retro · Sprint del proyecto integrador

Fecha: 14/12/2026 · Formato: Empezar · Dejar · Seguir

> **Equipo de una persona.** Feria Andina la hice solo (todos los roles), así que esta retro es individual: las notas son mías y los acuerdos también.

## Hechos del sprint (para no opinar en el aire)
- Entrega final (M6) el 4/12: pantallas, documentos y merges a `main` se terminaron el mismo día de la entrega.
- El pipeline de GitHub Actions nunca corrió: la cuenta quedó bloqueada por facturación («The job was not started because your account is locked due to a billing issue»). Los PR #12 y #15 quedaron con el check en rojo y para mergear hubo que desactivar la regla de `main`.
- Con el agente de IA salieron los tests, el código y la documentación base. Los tests encontraron problemas antes de llegar a `main`: control de acceso entre cooperativas (M4), dos errores en el celular (M6) y el teléfono con `+54` en el registro (M7).

## Empezar
- Pago online o un botón para seguir la compra por WhatsApp.

## Dejar
- Terminar todo el mismo día de la entrega.
- Arrancar sin saber si GitHub (el pipeline) funciona.

## Seguir
- Usar el agente de IA para escribir los tests, escribir código y documentar: me sirvió para generar la base del proyecto.

## Acuerdos de acción
| Acuerdo | Responsable | Se revisa |
|---|---|---|
| Tener todo terminado y mergeado a `main` 2 días antes de cada entrega. | Lucas | En la próxima retro, mirando la fecha del último merge |
| Antes de arrancar, revisar que GitHub Actions funciona: el primer día abro un PR de prueba y veo que el pipeline corra. | Lucas | El primer día del próximo sprint |
