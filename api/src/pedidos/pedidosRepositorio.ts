import type { Consultor } from '../baseDeDatos.js';
import type { Estado, ItemPedido, Pedido } from './tipos.js';

function aFechaIso(valor: unknown): string {
  return valor instanceof Date ? valor.toISOString() : String(valor);
}

const COLUMNAS_PEDIDO =
  'id, cooperativa_id, comprador_nombre, comprador_telefono, estado, total, creado_en, actualizado_en';

/** Trae los ítems de varios pedidos en una sola consulta (sin N+1) y arma cada Pedido. */
async function armarPedidos(db: Consultor, filas: Record<string, unknown>[]): Promise<Pedido[]> {
  if (filas.length === 0) return [];
  const { rows: filasItems } = await db.query(
    `SELECT i.pedido_id, i.producto_id, p.nombre, i.cantidad, i.precio_unitario
       FROM items_pedido i JOIN productos p ON p.id = i.producto_id
      WHERE i.pedido_id = ANY($1::int[])
      ORDER BY i.pedido_id, i.producto_id`,
    [filas.map((f) => Number(f.id))],
  );
  const itemsPorPedido = new Map<number, ItemPedido[]>();
  for (const item of filasItems) {
    const lista = itemsPorPedido.get(Number(item.pedido_id)) ?? [];
    lista.push({
      productoId: Number(item.producto_id),
      nombre: String(item.nombre),
      cantidad: Number(item.cantidad),
      precioUnitario: Number(item.precio_unitario),
    });
    itemsPorPedido.set(Number(item.pedido_id), lista);
  }
  return filas.map((fila) => ({
    id: Number(fila.id),
    cooperativaId: Number(fila.cooperativa_id),
    comprador: { nombre: String(fila.comprador_nombre), telefono: String(fila.comprador_telefono) },
    items: itemsPorPedido.get(Number(fila.id)) ?? [],
    estado: fila.estado as Estado,
    total: Number(fila.total),
    creadoEn: aFechaIso(fila.creado_en),
    actualizadoEn: aFechaIso(fila.actualizado_en),
  }));
}

/** Guarda un pedido nuevo con sus ítems y devuelve su id. */
export async function insertarPedido(
  tx: Consultor,
  datos: Pick<Pedido, 'cooperativaId' | 'comprador' | 'items' | 'total'> & { compradorId: number },
): Promise<number> {
  const { rows } = await tx.query(
    `INSERT INTO pedidos (cooperativa_id, comprador_id, comprador_nombre, comprador_telefono, total)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING id`,
    [datos.cooperativaId, datos.compradorId, datos.comprador.nombre, datos.comprador.telefono, datos.total],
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
    `SELECT ${COLUMNAS_PEDIDO} FROM pedidos WHERE id = $1 AND cooperativa_id = $2`,
    [id, cooperativaId],
  );
  const [pedido] = await armarPedidos(db, rows);
  return pedido;
}

/** Pedidos de una cooperativa, los más nuevos primero; opcionalmente solo los de un estado. */
export async function listarPedidos(db: Consultor, cooperativaId: number, estado?: Estado): Promise<Pedido[]> {
  const { rows } = await db.query(
    `SELECT ${COLUMNAS_PEDIDO}
       FROM pedidos
      WHERE cooperativa_id = $1 AND ($2::text IS NULL OR estado = $2)
      ORDER BY creado_en DESC, id DESC
      LIMIT 200`,
    [cooperativaId, estado ?? null],
  );
  return armarPedidos(db, rows);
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
