# Prompt M1 (idéntico para las dos herramientas)

Se pegó tal cual, sin agregar contexto, en una rama nueva creada desde `main`.

```text
Creá la función calcularTotal(items) en web/src/carrito/calcularTotal.ts.
Cada item tiene { precio: number; cantidad: number; descuento?: number }, donde descuento va de 0 a 1.
Devolvé el total redondeado a 2 decimales.
Si alguna cantidad es negativa, lanzá un Error con el mensaje "Cantidad inválida".
Agregá tests con Vitest para: carrito vacío, un producto con descuento y cantidad negativa.
```

| Herramienta | Rama |
|---|---|
| Claude Code | `ia/claude-code` |
| GitHub Copilot (modo agente) | `ia/copilot` |
