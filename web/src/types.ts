/** Producto como lo devuelve GET /productos (ver docs/api-productos.md). Precio en ARS. */
export interface Producto {
  id: number;
  nombre: string;
  precio: number;
  stock: number;
}
