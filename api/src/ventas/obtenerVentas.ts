import type { Consultor } from '../baseDeDatos.js';

/** Zona horaria de las cooperativas: un pedido del 1/12 a las 0:30 de Jujuy es de diciembre, no de noviembre. */
export const ZONA_HORARIA = 'America/Argentina/Jujuy';

export interface VentasPorProducto {
  productoId: number;
  nombre: string;
  unidades: number;
  total: number;
}

export interface VentasPorMes {
  mes: string; // "2026-12"
  pedidos: number;
  total: number;
}

export interface Ventas {
  porProducto: VentasPorProducto[];
  porMes: VentasPorMes[];
}

/**
 * Panel de ventas de una cooperativa (RF5). Cuenta los pedidos que no están cancelados.
 * Por producto: unidades y total, de mayor a menor. Por mes (hora de Jujuy): cantidad de pedidos y total.
 * Dos consultas agrupadas en la base, sin traer pedido por pedido.
 */
export async function obtenerVentas(db: Consultor, cooperativaId: number): Promise<Ventas> {
  const { rows: filasProducto } = await db.query(
    `SELECT p.id, p.nombre, SUM(i.cantidad) AS unidades, SUM(i.cantidad * i.precio_unitario) AS total
       FROM items_pedido i
       JOIN pedidos pe ON pe.id = i.pedido_id
       JOIN productos p ON p.id = i.producto_id
      WHERE pe.cooperativa_id = $1 AND pe.estado <> 'cancelado'
      GROUP BY p.id, p.nombre
      ORDER BY total DESC, p.nombre`,
    [cooperativaId],
  );
  const { rows: filasMes } = await db.query(
    `SELECT to_char(creado_en AT TIME ZONE $2, 'YYYY-MM') AS mes, COUNT(*) AS pedidos, SUM(total) AS total
       FROM pedidos
      WHERE cooperativa_id = $1 AND estado <> 'cancelado'
      GROUP BY mes
      ORDER BY mes`,
    [cooperativaId, ZONA_HORARIA],
  );

  return {
    porProducto: filasProducto.map((f) => ({
      productoId: Number(f.id),
      nombre: String(f.nombre),
      unidades: Number(f.unidades),
      total: Number(f.total),
    })),
    porMes: filasMes.map((f) => ({ mes: String(f.mes), pedidos: Number(f.pedidos), total: Number(f.total) })),
  };
}
