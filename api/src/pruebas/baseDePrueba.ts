import { readFileSync } from 'node:fs';
import { hashDeToken } from '../auth/autenticar.js';
import { hashearClave } from '../auth/clave.js';
import { crearBaseDeDatos, type BaseDeDatosConPool } from '../baseDeDatos.js';

/** Tokens y clave SOLO de prueba: se cargan en la base de prueba, nunca en una real. */
export const TOKEN_COOPERATIVA_1 = 'token-de-prueba-cooperativa-1';
export const TOKEN_COOPERATIVA_2 = 'token-de-prueba-cooperativa-2';
export const TOKEN_COMPRADOR = 'token-de-prueba-comprador';
export const CLAVE_DE_PRUEBA = 'clave-de-prueba';

export const comoCooperativa2 = { Authorization: `Bearer ${TOKEN_COOPERATIVA_2}` };
export const comoComprador = { Authorization: `Bearer ${TOKEN_COMPRADOR}` };

/** URL de la base de prueba. Sin ella, los tests de integración se saltean. */
export const URL_BASE_PRUEBA = process.env.TEST_DATABASE_URL;

// En el pipeline (CI=true) la base es obligatoria: si faltara, los tests no se saltean en silencio.
if (process.env.CI && !URL_BASE_PRUEBA) {
  throw new Error('En CI hace falta TEST_DATABASE_URL para correr los tests de integración');
}

const TABLAS = 'sesiones, items_pedido, pedidos, usuarios, productos, cooperativas';

/**
 * Conecta a la base de prueba y la recrea desde `api/db/esquema.sql`.
 * Se niega a usar una base cuyo nombre no incluya "test": los tests la vacían en cada caso.
 */
export async function conectarBaseDePrueba(url: string): Promise<BaseDeDatosConPool> {
  const nombre = new URL(url).pathname.slice(1);
  if (!/test/i.test(nombre)) {
    throw new Error(`TEST_DATABASE_URL tiene que ser una base de prueba (con "test" en el nombre); vino "${nombre}"`);
  }
  const db = crearBaseDeDatos(url);
  await db.query(`DROP TABLE IF EXISTS ${TABLAS} CASCADE`, []);
  await db.query(readFileSync(new URL('../../db/esquema.sql', import.meta.url), 'utf8'), []);
  return db;
}

/**
 * Vacía todas las tablas y carga datos conocidos:
 * - Cooperativa 1 (Tejedoras): Poncho (id 1, $45.000, stock 3), Gorro (id 2, $12.500, stock 1),
 *   Medias (id 3, $6.800,50, stock 0). Usuaria rosa@coop1.test (sesión TOKEN_COOPERATIVA_1).
 * - Cooperativa 2 (Quinoa): Quinoa (id 4, $3.200, stock 10). Usuario juan@coop2.test (TOKEN_COOPERATIVA_2).
 * - Comprador: ana@comprador.test (TOKEN_COMPRADOR). Los tres con la clave CLAVE_DE_PRUEBA.
 */
export async function cargarDatosDePrueba(db: BaseDeDatosConPool): Promise<void> {
  await db.query(`TRUNCATE ${TABLAS} RESTART IDENTITY CASCADE`, []);
  await db.query(
    `INSERT INTO cooperativas (nombre, localidad) VALUES
       ('Tejedoras de la Puna', 'Abra Pampa'),
       ('Quinoa del Altiplano', 'Cieneguillas')`,
    [],
  );
  await db.query(
    `INSERT INTO productos (cooperativa_id, nombre, precio, stock, tecnica) VALUES
       (1, 'Poncho de llama', 45000.00, 3, 'telar'),
       (1, 'Gorro de alpaca', 12500.00, 1, 'tejido a mano'),
       (1, 'Medias de llama', 6800.50, 0, 'tejido a mano'),
       (2, 'Quinoa blanca 1 kg', 3200.00, 10, NULL)`,
    [],
  );
  const clave = await hashearClave(CLAVE_DE_PRUEBA);
  await db.query(
    `INSERT INTO usuarios (email, clave_hash, nombre, telefono, rol, cooperativa_id) VALUES
       ('rosa@coop1.test', $1, 'Rosa Vilte', '3885550001', 'cooperativa', 1),
       ('juan@coop2.test', $1, 'Juan Mamaní', '3885550002', 'cooperativa', 2),
       ('ana@comprador.test', $1, 'Ana Quispe', '3885551234', 'comprador', NULL)`,
    [clave],
  );
  await db.query('INSERT INTO sesiones (token_hash, usuario_id) VALUES ($1, 1), ($2, 2), ($3, 3)', [
    hashDeToken(TOKEN_COOPERATIVA_1),
    hashDeToken(TOKEN_COOPERATIVA_2),
    hashDeToken(TOKEN_COMPRADOR),
  ]);
}

export async function stockDe(db: BaseDeDatosConPool, productoId: number): Promise<number> {
  const { rows } = await db.query('SELECT stock FROM productos WHERE id = $1', [productoId]);
  return Number(rows[0]?.stock);
}

export async function cantidadDePedidos(db: BaseDeDatosConPool): Promise<number> {
  const { rows } = await db.query('SELECT count(*) AS cantidad FROM pedidos', []);
  return Number(rows[0]?.cantidad);
}
