Verificación del README · M6 · 2026-12-04
Clon limpio de la rama feat/mvp-m6 en una carpeta vacía, siguiendo el README paso a paso.

1. Instalar: git clone + npm install ................................. OK
2. Configurar: en vez de crear api/.env (la IA no crea .env, ver AGENTS.md),
   se pasaron DATABASE_URL, TEST_DATABASE_URL y PORT como variables de entorno.
   La API las lee igual (--env-file-if-exists) ......................... OK
3. Crear las bases: createdb x2 + npm run db:reset
   → "Base lista: 2 cooperativas, 7 productos, 3 usuarios y 7 pedidos de ejemplo." OK
4. Levantar: npm run dev:api y npm run dev:web
   /health → {"ok":true}; /productos?cooperativaId=1 → 5 productos; web → 200 OK
5. Probar la app: POST /auth/login con rosa@manosdelaquebrada.test / feria2026 → token
   GET /pedidos y GET /ventas con ese token → pedidos y ventas de la cooperativa 1 OK
6. Tests: npm test → web 28 y API 147 pasan (con la base de tests) ......... OK

Pasos que fallaron: ninguno.
