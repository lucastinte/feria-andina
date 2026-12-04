import type { Consultor } from '../baseDeDatos.js';

export interface ProductoParaPedido {
  id: number;
  cooperativaId: number;
  nombre: string;
  precio: number;
  stock: number;
}

/**
 * Lee los productos de un pedido y los bloquea (FOR UPDATE) hasta que termine la transacción:
 * si dos personas compran el último poncho a la vez, la segunda espera y ve el stock ya descontado.
 * Se ordenan por id para que dos transacciones bloqueen siempre en el mismo orden (sin deadlocks).
 */
export async function bloquearProductos(tx: Consultor, ids: number[]): Promise<ProductoParaPedido[]> {
  const { rows } = await tx.query(
    `SELECT id, cooperativa_id, nombre, precio, stock
       FROM productos
      WHERE id = ANY($1::int[]) AND activo
      ORDER BY id
        FOR UPDATE`,
    [ids],
  );
  return rows.map((fila) => ({
    id: Number(fila.id),
    cooperativaId: Number(fila.cooperativa_id),
    nombre: String(fila.nombre),
    precio: Number(fila.precio),
    stock: Number(fila.stock),
  }));
}

/** Suma `delta` al stock de un producto (negativo para descontar). */
export async function ajustarStock(tx: Consultor, productoId: number, delta: number): Promise<void> {
  await tx.query('UPDATE productos SET stock = stock + $2 WHERE id = $1', [productoId, delta]);
}
