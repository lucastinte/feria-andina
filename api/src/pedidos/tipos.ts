export const ESTADOS = ['pendiente', 'confirmado', 'entregado', 'cancelado'] as const;

export type Estado = (typeof ESTADOS)[number];

export interface ItemPedido {
  productoId: number;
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
