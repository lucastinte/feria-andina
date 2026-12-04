/** RF4: recibido → preparado → entregado. Un pedido recibido o preparado también se puede cancelar. */
export const ESTADOS = ['recibido', 'preparado', 'entregado', 'cancelado'] as const;

export type Estado = (typeof ESTADOS)[number];

export interface ItemPedido {
  productoId: number;
  /** Nombre del producto (para mostrar el pedido sin otra consulta). */
  nombre: string;
  cantidad: number;
  /** Copia del precio del producto al momento de crear el pedido (ARS). */
  precioUnitario: number;
}

export interface Pedido {
  id: number;
  cooperativaId: number;
  comprador: { nombre: string; telefono: string };
  items: ItemPedido[];
  estado: Estado;
  /** ARS, calculado por el servidor. */
  total: number;
  creadoEn: string;
  actualizadoEn: string;
}

/** Body ya validado de POST /pedidos. */
export interface NuevoPedido {
  cooperativaId: number;
  comprador: { nombre: string; telefono: string };
  items: { productoId: number; cantidad: number }[];
}
