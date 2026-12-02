import { readFileSync } from 'node:fs';
import { crearBaseDeDatos, type BaseDeDatosConPool } from '../baseDeDatos.js';
import { hashDeToken } from '../cooperativas/autenticarCooperativa.js';

/** Tokens SOLO de prueba: se cargan en la base de prueba, nunca en una real. */
export const TOKEN_COOPERATIVA_1 = 'token-de-prueba-cooperativa-1';
export const TOKEN_COOPERATIVA_2 = 'token-de-prueba-cooperativa-2';

/** URL de la base de prueba. Sin ella, los tests de integración se saltean. */
export const URL_BASE_PRUEBA = process.env.TEST_DATABASE_URL;

/**
 * Conecta a la base de prueba y crea las tablas si faltan.
 * Se niega a usar una base cuyo nombre no incluya "test": los tests la vacían en cada caso.
 */
export async function conectarBaseDePrueba(url: string): Promise<BaseDeDatosConPool> {
  const nombre = new URL(url).pathname.slice(1);
  if (!/test/i.test(nombre)) {
    throw new Error(`TEST_DATABASE_URL tiene que ser una base de prueba (con "test" en el nombre); vino "${nombre}"`);
  }
  const db = crearBaseDeDatos(url);
  const esquema = readFileSync(new URL('../../db/esquema.sql', import.meta.url), 'utf8');
  await db.query(esquema, []);
  return db;
}

/**
 * Vacía todas las tablas y carga datos conocidos:
 * - Cooperativa 1 (Tejedoras): Poncho (id 1, $45.000, stock 3), Gorro (id 2, $12.500, stock 1),
 *   Medias (id 3, $6.800,50, stock 0).
 * - Cooperativa 2 (Quinoa): Quinoa (id 4, $3.200, stock 10).
 */
export async function cargarDatosDePrueba(db: BaseDeDatosConPool): Promise<void> {
  await db.query('TRUNCATE items_pedido, pedidos, productos, cooperativas RESTART IDENTITY CASCADE', []);
  await db.query(
    `INSERT INTO cooperativas (nombre, localidad) VALUES
       ('Tejedoras de la Puna', 'Abra Pampa'),
       ('Quinoa del Altiplano', 'Cieneguillas')`,
    [],
  );
  await db.query('UPDATE cooperativas SET token_hash = $2 WHERE id = $1', [1, hashDeToken(TOKEN_COOPERATIVA_1)]);
  await db.query('UPDATE cooperativas SET token_hash = $2 WHERE id = $1', [2, hashDeToken(TOKEN_COOPERATIVA_2)]);
  await db.query(
    `INSERT INTO productos (cooperativa_id, nombre, precio, stock) VALUES
       (1, 'Poncho de llama', 45000.00, 3),
       (1, 'Gorro de alpaca', 12500.00, 1),
       (1, 'Medias de llama', 6800.50, 0),
       (2, 'Quinoa blanca 1 kg', 3200.00, 10)`,
    [],
  );
}

export async function stockDe(db: BaseDeDatosConPool, productoId: number): Promise<number> {
  const { rows } = await db.query('SELECT stock FROM productos WHERE id = $1', [productoId]);
  return Number(rows[0]?.stock);
}

export async function cantidadDePedidos(db: BaseDeDatosConPool): Promise<number> {
  const { rows } = await db.query('SELECT count(*) AS cantidad FROM pedidos', []);
  return Number(rows[0]?.cantidad);
}
