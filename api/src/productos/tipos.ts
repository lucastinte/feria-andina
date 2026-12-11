import type { Tecnica } from './tecnicas.js';

/** Producto tal como lo usa el catálogo del front. Precio en ARS. */
export interface Producto {
  id: number;
  nombre: string;
  precio: number;
  stock: number;
}

export interface ConsultaProductos {
  cooperativaId: number;
  pagina: number;
  /** Si viene, solo los productos de esa técnica. */
  tecnica?: Tecnica;
}
