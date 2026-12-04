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
    // Los tests de integración comparten la base de prueba: los archivos corren de a uno.
    fileParallelism: false,
    coverage: {
      provider: 'v8',
      include: ['src/**/*.ts'],
      // index.ts y resetearBase.ts son puntos de entrada que solo conectan con la base real:
      // se prueban ejecutándolos, no con tests.
      exclude: ['src/**/*.test.ts', 'src/pruebas/**', 'src/index.ts', 'src/db/resetearBase.ts'],
      reporter: ['text', 'html'],
    },
  },
});
