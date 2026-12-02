/** Redondea a 2 decimales sin el error de `Math.round(x * 100) / 100` (por ejemplo, con 1.005). */
function redondearA2Decimales(valor: number): number {
  return Number(`${Math.round(Number(`${valor}e2`))}e-2`);
}

/**
 * Total de un pedido en ARS: suma de `precioUnitario × cantidad` de cada ítem.
 * Redondea solo el resultado final, como pide AGENTS.md.
 */
export function calcularTotalPedido(items: { precioUnitario: number; cantidad: number }[]): number {
  const total = items.reduce((suma, item) => suma + item.precioUnitario * item.cantidad, 0);
  return redondearA2Decimales(total);
}
