// Borra las tablas de la base de DESARROLLO y la vuelve a crear con los datos de ejemplo.
// Uso: npm run db:reset   (lee DATABASE_URL de api/.env)
// Es siempre la misma tarea, así que es un script y no un pedido a la IA.
import { readFileSync } from 'node:fs';
import { crearBaseDeDatos } from '../baseDeDatos.js';

const url = process.env.DATABASE_URL;
if (!url) throw new Error('Falta DATABASE_URL: copiá api/.env.example a api/.env y completalo');
if (process.env.NODE_ENV === 'production' || /prod/i.test(new URL(url).pathname)) {
  throw new Error('db:reset borra todos los datos: no se puede usar contra una base de producción');
}

const leer = (archivo: string) => readFileSync(new URL(`../../db/${archivo}`, import.meta.url), 'utf8');

const db = crearBaseDeDatos(url);
try {
  await db.query('DROP TABLE IF EXISTS sesiones, items_pedido, pedidos, usuarios, productos, cooperativas CASCADE', []);
  await db.query(leer('esquema.sql'), []);
  await db.query(leer('datos-ejemplo.sql'), []);
  const { rows } = await db.query(
    `SELECT (SELECT count(*) FROM cooperativas) AS cooperativas, (SELECT count(*) FROM productos) AS productos,
            (SELECT count(*) FROM usuarios) AS usuarios, (SELECT count(*) FROM pedidos) AS pedidos`,
    [],
  );
  const f = rows[0];
  console.log(
    `Base lista: ${f?.cooperativas} cooperativas, ${f?.productos} productos, ${f?.usuarios} usuarios y ${f?.pedidos} pedidos de ejemplo.`,
  );
} finally {
  await db.cerrar();
}
