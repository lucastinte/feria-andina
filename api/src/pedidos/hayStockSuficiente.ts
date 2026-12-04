/**
 * Indica si alcanza el stock para la cantidad pedida.
 * Pedir exactamente lo que hay está permitido: el producto queda con stock 0.
 */
export function hayStockSuficiente(stock: number, cantidad: number): boolean {
  return cantidad <= stock;
}
