import type { BaseDeDatos } from '../baseDeDatos.js';
import type { ConsultaProductos, Producto } from './tipos.js';

export const PRODUCTOS_POR_PAGINA = 20;

/**
 * Devuelve una página de productos de una cooperativa, ordenados por nombre.
 * Trae solo las columnas que usa el front y pasa todos los valores como parámetros ($1, $2, $3).
 */
export async function listarProductos(
  db: BaseDeDatos,
  { cooperativaId, pagina }: ConsultaProductos,
): Promise<Producto[]> {
  const { rows } = await db.query(
    `SELECT id, nombre, precio, stock
       FROM productos
      WHERE cooperativa_id = $1 AND activo
      ORDER BY nombre, id
      LIMIT $2 OFFSET $3`,
    [cooperativaId, PRODUCTOS_POR_PAGINA, (pagina - 1) * PRODUCTOS_POR_PAGINA],
  );

  // node-postgres devuelve las columnas NUMERIC como texto ("45000.00"): las pasamos a número.
  return rows.map((fila) => ({
    id: Number(fila.id),
    nombre: String(fila.nombre),
    precio: Number(fila.precio),
    stock: Number(fila.stock),
  }));
}
