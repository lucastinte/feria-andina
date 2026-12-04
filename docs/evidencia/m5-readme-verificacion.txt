# Verificación del README en una carpeta limpia (M5)

Proceso: borrador de la IA (docs/evidencia/m5-readme-borrador.md) → clon en carpeta vacía → seguirlo al pie de la letra → corregir → segunda pasada con el README final.
PostgreSQL local sin contraseña, como queda con Homebrew. Los tokens no se muestran.

## Primera pasada: borrador

$ createdb feria_andina
ok
$ createdb feria_andina_test
ok
$ npm run db:reset

Base lista: 2 cooperativas y 5 productos de ejemplo.
$ npm test
      Tests  14 passed (14)
      Tests  114 passed (114)
$ npm run test:coverage
npm error
npm error To see a list of scripts, run:
npm error   npm run
$ npm run lint
Checked 55 files in 36ms. No fixes applied.
$ npm run check
Checked 55 files in 36ms. No fixes applied.
      Tests  14 passed (14)
      Tests  114 passed (114)
✓ built in 171ms

$ npm run dev:api   →

API de Feria Andina escuchando en http://localhost:3000
$ curl http://localhost:3000
<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>Error</title>
</head>
<body>
<pre>Cannot GET /</pre>
</body>
</html>
  [404]
$ curl http://localhost:3000/productos?cooperativaId=1
[{"id":2,"nombre":"Gorro de alpaca","precio":12500,"stock":0},{"id":3,"nombre":"Medias de llama","precio":6800.5,"stock"

$ npm run dev:web   →
  VITE v8.4.0  ready in 256 ms
  ➜  Local:   http://localhost:5173/
$ curl http://localhost:5173/api/productos?cooperativaId=1
[{"id":2,"nombre":"Gorro de alpaca","precio":12500,"stock":0},{"id":3,"nombre":"Medias de llama","precio":6800.5,"stock"

$ curl -X PATCH /pedidos/1/estado (cooperativa: ¿cómo me identifico?)
{"error":"Falta identificarse"}  [401]

### Qué falló o faltó
1. `npm run test:coverage` no existe en la raíz (solo en api/): npm error.
2. "API en http://localhost:3000": abrir esa URL daba 404 con una página HTML ("Cannot GET /").
3. No decía cómo identificarse como cooperativa: PATCH /pedidos/1/estado → 401 sin forma de conseguir un token.
4. ⚠️ COMPLETAR sin resolver: versión de Node, versión de PostgreSQL, formato de DATABASE_URL.
5. No avisaba que sin TEST_DATABASE_URL los 30 tests de integración se saltean.

## Segunda pasada: README final, al pie de la letra, en una carpeta vacía
$ git clone … && cd feria-andina && npm install
found 0 vulnerabilities
$ cp api/.env.example api/.env  (y completarlo como dice el README)
ok
$ createdb feria_andina && createdb feria_andina_test
ok
$ npm run db:reset
Base lista: 2 cooperativas y 5 productos de ejemplo.
$ npm run dev:api / npm run dev:web
  ➜  Local:   http://localhost:5173/
API de Feria Andina escuchando en http://localhost:3000
$ curl http://localhost:3000/health
{"ok":true}
$ curl "http://localhost:3000/productos?cooperativaId=1"
[{"id":2,"nombre":"Gorro de alpaca","precio":12500,"stock":0},{"id":3,"nombre":"Medias de 
…
$ curl http://localhost:5173 (catálogo)
200
$ curl -X POST http://localhost:3000/pedidos … (ejemplo del README)
{"id":1,"cooperativaId":1,"comprador":{"nombre":"Ana Quispe","telefono":"3885551234"},"items":[{"productoId":1,"cantidad":1,"precioUnitario":45000}],"estado":"pendiente","total":45000,"creadoEn":"…","actualizadoEn":"…"}  [201]
$ npm run token:cooperativa -- 1
(token de 43 caracteres: 43)
$ curl http://localhost:3000/pedidos/1 -H "Authorization: Bearer TOKEN"
{"id":1,"cooperativaId":1,"comprador":{"nombre":"Ana Quispe","telefono":"3885551
…
$ npm test
      Tests  14 passed (14)
      Tests  116 passed (116)
$ npm run test:coverage -w api
      Tests  116 passed (116)
All files          |   98.54 |    96.11 |     100 |   99.44 |                   
$ npm run lint
Checked 56 files in 37ms. No fixes applied.
$ npm run check
Checked 56 files in 41ms. No fixes applied.       Tests  14 passed (14)       Tests  116 passed (116) ✓ built in 206ms 
