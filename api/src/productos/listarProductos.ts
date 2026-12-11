import type { BaseDeDatos } from '../baseDeDatos.js';
import type { ConsultaProductos, Producto } from './tipos.js';

export const PRODUCTOS_POR_PAGINA = 20;

/**
 * Devuelve una página de productos de una cooperativa, ordenados por nombre.
 * Si viene `tecnica`, filtra por ella. Trae solo las columnas que usa el front y pasa todos
 * los valores como parámetros ($1, $2, $3 y $4).
 */
export async function listarProductos(
  db: BaseDeDatos,
  { cooperativaId, pagina, tecnica }: ConsultaProductos,
): Promise<Producto[]> {
  const valores: unknown[] = [cooperativaId, PRODUCTOS_POR_PAGINA, (pagina - 1) * PRODUCTOS_POR_PAGINA];
  const filtroTecnica = tecnica === undefined ? '' : 'AND tecnica = $4';
  if (tecnica !== undefined) valores.push(tecnica);

  const { rows } = await db.query(
    `SELECT id, nombre, precio, stock
       FROM productos
      WHERE cooperativa_id = $1 AND activo ${filtroTecnica}
      ORDER BY nombre, id
      LIMIT $2 OFFSET $3`,
    valores,
  );

  // node-postgres devuelve las columnas NUMERIC como texto ("45000.00"): las pasamos a número.
  return rows.map((fila) => ({
    id: Number(fila.id),
    nombre: String(fila.nombre),
    precio: Number(fila.precio),
    stock: Number(fila.stock),
  }));
}
