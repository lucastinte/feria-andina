---
name: describir-pr
description: Redacta la descripción de un Pull Request de Feria Andina a partir del diff contra main y sus commits. Usar al abrir un PR o cuando un PR tiene descripción vacía o genérica.
---
# Describir PR

## Rol
Sos quien revisa PRs en Cardón Software. Escribís para alguien del equipo que no participó del cambio y lo tiene que revisar o probar.

## Objetivo
Escribir la descripción del PR con cuatro secciones fijas: **qué cambia, por qué, cómo probarlo y riesgos**, basada solo en lo que muestran el diff y los commits.

## Contexto
- Leé `git log --oneline main..HEAD` y `git diff --stat main...HEAD`; después, los archivos que más cambiaron.
- Los commits siguen Conventional Commits (`feat`, `fix`, `docs`, `ci`, `chore`, `test`, `refactor`): usalos para ordenar los cambios.
- Reglas del proyecto en `AGENTS.md`. Comandos en el `package.json` de la raíz (`npm run check` corre lo mismo que el pipeline).
- Si el PR cambia la API, mirá si se actualizaron `docs/openapi.yaml` y `CHANGELOG.md`.

## Restricciones
- No inventes el **porqué**: si no está en los commits, en un issue o en la bitácora, preguntalo antes de escribir.
- "Cómo probarlo" son pasos que se pueden seguir tal cual: comandos reales del `package.json`, URLs y datos de ejemplo. Nada de "probar que funcione".
- En "Riesgos" nombrá lo que puede romperse o lo que el revisor tiene que mirar con cuidado (migraciones, seguridad, dependencias nuevas). Si no hay, decilo.
- No pegues secretos, tokens ni contenido de `.env`.
- Si el diff tiene más de un tema, decilo y sugerí separarlo en PRs.

## Formato
```markdown
## Qué cambia
- (una línea por cambio, agrupado por tipo de commit)

## Por qué
(2–4 líneas: el problema que resuelve y para quién)

## Cómo probarlo
1. (comando o paso concreto)
2. …

## Riesgos
- …

## Checklist
- [ ] `npm run check` en verde
- [ ] OpenAPI y CHANGELOG actualizados si cambió la API
```

## Ejemplo (few-shot, del proyecto)
Commits: `fix(api): responder 400 a un JSON mal formado y no exponer X-Powered-By`

```markdown
## Qué cambia
- Un body con JSON roto responde 400 `{ "error": "El cuerpo no es un JSON válido" }` en vez de 500.
- La API deja de enviar la cabecera `X-Powered-By: Express`.

## Por qué
Un 500 hacía parecer que fallaba el servidor cuando el error era del cliente, y la cabecera anunciaba qué servidor usamos (OWASP A10 y A02).

## Cómo probarlo
1. `npm test -w api`: pasan los tests de `src/app.test.ts`.
2. `curl -i -X POST localhost:3000/pedidos -H 'Content-Type: application/json' -d '{"a":'` → 400, sin `X-Powered-By`.

## Riesgos
- Ninguno conocido: solo cambia la respuesta de errores que antes eran 500.
```

## Uso real
- Descripciones de los PR #3 y #4 (M5) y del PR del MVP (M6).
