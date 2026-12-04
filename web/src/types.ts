/** Producto como lo devuelve GET /productos (ver docs/openapi.yaml). Precio en ARS. */
export interface Producto {
  id: number;
  nombre: string;
  precio: number;
  stock: number;
}

export interface Cooperativa {
  id: number;
  nombre: string;
  localidad: string;
}

export type Rol = 'cooperativa' | 'comprador';

export interface Usuario {
  id: number;
  nombre: string;
  rol: Rol;
  cooperativaId: number | null;
}

export interface Sesion {
  token: string;
  usuario: Usuario;
}

/** RF4: recibido → preparado → entregado (y cancelado). */
export type Estado = 'recibido' | 'preparado' | 'entregado' | 'cancelado';

export interface ItemPedido {
  productoId: number;
  nombre: string;
  cantidad: number;
  precioUnitario: number;
}

export interface Pedido {
  id: number;
  cooperativaId: number;
  comprador: { nombre: string; telefono: string };
  items: ItemPedido[];
  estado: Estado;
  total: number;
  creadoEn: string;
  actualizadoEn: string;
}

export interface Ventas {
  porProducto: { productoId: number; nombre: string; unidades: number; total: number }[];
  porMes: { mes: string; pedidos: number; total: number }[];
}
