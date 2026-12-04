import type { Consultor } from '../baseDeDatos.js';
import type { Estado, ItemPedido, Pedido } from './tipos.js';

function aFechaIso(valor: unknown): string {
  return valor instanceof Date ? valor.toISOString() : String(valor);
}

/** Guarda un pedido nuevo con sus ítems y devuelve su id. */
export async function insertarPedido(
  tx: Consultor,
  datos: Pick<Pedido, 'cooperativaId' | 'comprador' | 'items' | 'total'>,
): Promise<number> {
  const { rows } = await tx.query(
    `INSERT INTO pedidos (cooperativa_id, comprador_nombre, comprador_telefono, total)
     VALUES ($1, $2, $3, $4)
     RETURNING id`,
    [datos.cooperativaId, datos.comprador.nombre, datos.comprador.telefono, datos.total],
  );
  const id = Number(rows[0]?.id);

  for (const item of datos.items) {
    await tx.query(
      `INSERT INTO items_pedido (pedido_id, producto_id, cantidad, precio_unitario)
       VALUES ($1, $2, $3, $4)`,
      [id, item.productoId, item.cantidad, item.precioUnitario],
    );
  }
  return id;
}

/**
 * Busca un pedido completo, con sus ítems, solo si es de `cooperativaId`.
 * Devuelve `undefined` si no existe o si es de otra cooperativa (no se distingue a propósito).
 */
export async function buscarPedido(db: Consultor, id: number, cooperativaId: number): Promise<Pedido | undefined> {
  const { rows } = await db.query(
    `SELECT id, cooperativa_id, comprador_nombre, comprador_telefono, estado, total, creado_en, actualizado_en
       FROM pedidos
      WHERE id = $1 AND cooperativa_id = $2`,
    [id, cooperativaId],
  );
  const fila = rows[0];
  if (!fila) return undefined;

  const { rows: filasItems } = await db.query(
    `SELECT producto_id, cantidad, precio_unitario
       FROM items_pedido
      WHERE pedido_id = $1
      ORDER BY producto_id`,
    [id],
  );
  const items: ItemPedido[] = filasItems.map((item) => ({
    productoId: Number(item.producto_id),
    cantidad: Number(item.cantidad),
    precioUnitario: Number(item.precio_unitario),
  }));

  return {
    id: Number(fila.id),
    cooperativaId: Number(fila.cooperativa_id),
    comprador: { nombre: String(fila.comprador_nombre), telefono: String(fila.comprador_telefono) },
    items,
    estado: fila.estado as Estado,
    total: Number(fila.total),
    creadoEn: aFechaIso(fila.creado_en),
    actualizadoEn: aFechaIso(fila.actualizado_en),
  };
}

/** Lee el estado de un pedido de `cooperativaId` y lo bloquea hasta que termine la transacción. */
export async function bloquearEstadoPedido(
  tx: Consultor,
  id: number,
  cooperativaId: number,
): Promise<Estado | undefined> {
  const { rows } = await tx.query(
    'SELECT estado FROM pedidos WHERE id = $1 AND cooperativa_id = $2 FOR UPDATE',
    [id, cooperativaId],
  );
  return rows[0]?.estado as Estado | undefined;
}

export async function actualizarEstadoPedido(tx: Consultor, id: number, estado: Estado): Promise<void> {
  await tx.query('UPDATE pedidos SET estado = $2, actualizado_en = now() WHERE id = $1', [id, estado]);
}
