import { defineConfig } from 'vitest/config';

// Si TEST_DATABASE_URL no viene del entorno, la busca en api/.env (que no se sube al repo).
if (!process.env.TEST_DATABASE_URL) {
  try {
    process.loadEnvFile('.env');
  } catch {
    // Sin .env: los tests de integración se saltean.
  }
}

export default defineConfig({
  test: {
    environment: 'node',
    include: ['src/**/*.test.ts'],
    coverage: {
      provider: 'v8',
      include: ['src/**/*.ts'],
      // index.ts solo arranca el servidor con la base real: se prueba levantándolo, no con tests.
      exclude: ['src/**/*.test.ts', 'src/pruebas/**', 'src/index.ts'],
      reporter: ['text', 'html'],
    },
  },
});
