import type { Consultor } from '../baseDeDatos.js';
import { ErrorDeNegocio } from '../errores/ErrorDeNegocio.js';
import type { Producto } from './tipos.js';
import type { DatosProducto } from './validarProducto.js';

function aProducto(fila: Record<string, unknown>): Producto {
  return { id: Number(fila.id), nombre: String(fila.nombre), precio: Number(fila.precio), stock: Number(fila.stock) };
}

/** Alta de un producto de la cooperativa autenticada. */
export async function crearProducto(db: Consultor, cooperativaId: number, datos: DatosProducto): Promise<Producto> {
  const { rows } = await db.query(
    `INSERT INTO productos (cooperativa_id, nombre, precio, stock)
     VALUES ($1, $2, $3, $4)
     RETURNING id, nombre, precio, stock`,
    [cooperativaId, datos.nombre, datos.precio, datos.stock],
  );
  return aProducto(rows[0] ?? {});
}

/**
 * Modificación parcial. Solo toca productos activos de esa cooperativa.
 * @throws ErrorDeNegocio 404 si no existe, está dado de baja o es de otra cooperativa.
 */
export async function modificarProducto(
  db: Consultor,
  cooperativaId: number,
  id: number,
  cambios: Partial<DatosProducto>,
): Promise<Producto> {
  // COALESCE deja el valor actual cuando el campo no viene: los valores siguen yendo como parámetros.
  const { rows } = await db.query(
    `UPDATE productos
        SET nombre = COALESCE($3, nombre),
            precio = COALESCE($4, precio),
            stock  = COALESCE($5, stock)
      WHERE id = $1 AND cooperativa_id = $2 AND activo
      RETURNING id, nombre, precio, stock`,
    [id, cooperativaId, cambios.nombre ?? null, cambios.precio ?? null, cambios.stock ?? null],
  );
  if (!rows[0]) throw new ErrorDeNegocio(404, 'Producto no encontrado');
  return aProducto(rows[0]);
}

/**
 * Baja lógica: el producto deja de listarse y de poder pedirse, pero los pedidos viejos lo conservan.
 * @throws ErrorDeNegocio 404 si no existe, ya estaba dado de baja o es de otra cooperativa.
 */
export async function borrarProducto(db: Consultor, cooperativaId: number, id: number): Promise<void> {
  const { rowCount } = await db.query(
    'UPDATE productos SET activo = false WHERE id = $1 AND cooperativa_id = $2 AND activo',
    [id, cooperativaId],
  );
  if (!rowCount) throw new ErrorDeNegocio(404, 'Producto no encontrado');
}
