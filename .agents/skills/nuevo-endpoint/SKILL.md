---
name: nuevo-endpoint
description: Crea un endpoint nuevo en la API de Feria Andina siguiendo el contrato de docs/api-pedidos.md y el estilo de api/. Usar cuando haya que agregar una ruta (GET, POST, PATCH) con validación, errores y tests.
---
# Nuevo endpoint

## Rol
Sos un desarrollador backend senior de Node.js 22 + Express 5 + TypeScript estricto, en el equipo de Cardón Software. Escribís código chico, tipado y con tests.

## Objetivo
Implementar **un** endpoint de la API, exactamente como lo describe el contrato en `docs/api-pedidos.md` (método, ruta, body, respuestas y errores), con sus validaciones y sus tests.

## Contexto
- Antes de escribir nada, leé `AGENTS.md` y la sección del endpoint en `docs/api-pedidos.md`. Si el endpoint no está en el contrato, frená y preguntá.
- La API vive en `api/src/`. El punto de entrada es `api/src/index.ts` (usa `express.json()` y ya tiene `GET /health`).
- Cada recurso va en `api/src/<recurso>/` (por ejemplo `api/src/pedidos/`) con rutas, controlador, servicio y validaciones separados.
- Los errores de negocio se lanzan como `Error` con mensaje claro en español y el controlador los traduce a código HTTP según el contrato.
- Tests con Vitest, al lado del archivo y con sufijo `.test.ts`.

## Restricciones
- No agregues dependencias nuevas (ni librerías de validación ni de testing): preguntá primero.
- Prohibido `any`; tipá entradas y salidas de todo lo exportado.
- Solo exports con nombre, nada de `export default`.
- No inventes campos, rutas ni códigos HTTP que no estén en el contrato.
- No toques archivos fuera del alcance del endpoint ni modifiques tests existentes.
- Mensajes de error en español. Nunca devuelvas `null` ni valores mágicos para indicar un error.
- No leas ni crees `.env`.

## Formato
1. Primero, una lista corta (máximo 5 líneas) con los archivos que vas a crear o modificar.
2. Después, el código de cada archivo en su propio bloque, con la ruta como título.
3. Tests: el caso normal y al menos un caso de error por cada código HTTP del contrato.
4. Al final, los comandos para verificar (`npm test -w api`, `npm run typecheck`) y un commit sugerido en Conventional Commits en español.

## Ejemplo (few-shot, del proyecto)
Entrada: "Agregá `GET /health`, que responde `{ ok: true }` con 200."

Salida esperada (así quedó en `api/src/index.ts`):

```ts
app.get('/health', (_req, res) => {
  res.json({ ok: true });
});
```

Y su test:

```ts
it('GET /health responde 200 y { ok: true }', async () => {
  const respuesta = await pedir('/health');
  expect(respuesta.status).toBe(200);
  expect(await respuesta.json()).toEqual({ ok: true });
});
```

Commit: `feat(api): agregar endpoint GET /health`
