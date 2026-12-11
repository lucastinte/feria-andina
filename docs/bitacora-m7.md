# Bitácora M7 · Antes y después

Cambio elegido: **el registro de compradores rechazaba el teléfono con `+54`, espacios o guiones** (como lo autocompleta el celular). Herramienta de IA: Claude, usada como editora; los borradores son míos.

## Issue ([#14](https://github.com/lucastinte/feria-andina/issues/14))
- **Mi borrador:**
  1. «Tiene que aceptar ambos formatos, la API. Tendría que salir un alert o algo en rojo que diga. Corregir eso.»
  2. «Error teléfono no acepta teléfono con característica, lo que se espera es que lo acepte así o ver si se puede poner de otros países.»
- **Prompt de revisión:** «Revisá este issue como si lo tuvieras que resolver vos. Marcá qué falta para poder reproducirlo y qué frases son ambiguas. No lo reescribas: devolveme una lista de preguntas.»
- **Preguntas de la IA:** ¿dónde pasa (qué pantalla)? ¿qué pasos sigo? ¿qué número exacto y qué mensaje? ¿en qué navegador? ¿lo que falla es la característica o el `+`, los espacios y el guion? ¿qué formatos tienen que funcionar? ¿lo de otros países va acá o en otro issue? ¿cómo sabría que quedó resuelto?
- **Qué le sumé por la IA:**
  - La pantalla exacta («Crear cuenta de comprador», desde Ingresar).
  - Los pasos numerados y el número exacto (`+54 9 388 555-1234`).
  - Que también falla con espacios (`388 555 1234`).
  - Cómo sé que quedó resuelto: la cuenta se crea y vuelve al inicio.
  - El entorno (Safari en la notebook) y una captura con un email de prueba.
  - Le pedí a la IA que ordenara mis respuestas en la plantilla de Bug, sin agregar nada, y las revisé.
- **Qué descarté y por qué:**
  - **El selector de país:** una lista con los códigos de cada país. Es otra mejora que cambia el formulario, y este arreglo ya acepta la característica de cualquier país; si hace falta, va en otro issue.
  - **«No importa cuántos números»:** la IA marcó que era falso (la API pide entre 8 y 15 dígitos) y lo saqué.
  - **«Un alert en rojo»:** al probarlo vi que el mensaje en rojo ya existía; el problema era que rechazaba números correctos.

## PR ([#15](https://github.com/lucastinte/feria-andina/pull/15))
- **Qué tuve que aclarar para que se entienda sin mí:**
  - Borré el texto que GitHub copió solo del commit, que no era mío.
  - Completé `Closes #14`: con `Refs #14` el issue no se cierra al mergear.
  - Puse los pasos para probarlo (los mismos del issue, más `npm test -w api -- telefono`, con 12 tests en verde) y tildé el checklist.
  - Anoté en «Para revisar» que el formulario sigue diciendo «(solo números)».
- **Qué descarté y por qué:** no sumé las 3 sugerencias de la IA:
  - contar qué pasaba antes;
  - nombrar los espacios y guiones en «Qué cambia»;
  - explicar el «solo números».
  Lo que pasaba antes (salía «Teléfono inválido» si poníamos guion, espacio o `+`) ya estaba explicado en el issue #14, que el PR cierra. Y el «solo números» del formulario se eligió así desde antes, así que lo dejé.
- **Nota:** el check del PR falla porque la cuenta de GitHub tiene Actions bloqueado por facturación («The job was not started…»), no por el código. En local, `npm run check` pasa (28 tests de la web y 162 de la API).

## Mensaje a Rosa
- **Borrador:** «Ahora pueden poner número de teléfono con característica +54 y así. No, ella no tiene que hacer nada. Lo ve en este instante.»
- **Prompt de revisión:** «Marcá la jerga y las frases confusas. No agregues promesas ni plazos.»
- **Marcas de la IA que tomé:**
  - «En este instante» no era cierto: el arreglo todavía no está publicado.
  - «Pueden»: ¿quiénes?
  - «Y así»: es vago.
  - Faltaba qué gana ella.
  - Faltaban el saludo y el cierre.
- **Versión final (69 palabras):**

  > Hola Rosa, ¿cómo estás?
  >
  > Te cuento un cambio: ahora, los que crean su cuenta para comprar pueden poner el teléfono con la característica (+54), con espacios, con guiones o con un número de otro país. Así ningún comprador se queda sin poder registrarse por cómo escribió el teléfono.
  >
  > No tenés que hacer nada. Lo vas a ver cuando publiquemos la próxima actualización de la app.
  >
  > ¡Gracias y hasta luego!

- **Jerga que saqué:**
  - «cuando se suba a main» → «cuando publiquemos la próxima actualización de la app»;
  - «mejor interactividad en ese form» → «así ningún comprador se queda sin poder registrarse por cómo escribió el teléfono».
