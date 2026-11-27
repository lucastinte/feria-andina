export interface ItemCarrito {
  precio: number;
  cantidad: number;
  /** Descuento como fracción: 0 = sin descuento, 1 = 100 %. */
  descuento?: number;
}

function validarItem({ precio, cantidad, descuento = 0 }: ItemCarrito): void {
  if (!Number.isFinite(cantidad) || cantidad < 0) {
    throw new Error('Cantidad inválida');
  }
  if (!Number.isFinite(precio) || precio < 0) {
    throw new Error('Precio inválido');
  }
  if (!Number.isFinite(descuento) || descuento < 0 || descuento > 1) {
    throw new Error('Descuento inválido');
  }
}

/**
 * Redondea a 2 decimales "mitad hacia arriba" sin el error de coma flotante
 * de `Math.round(x * 100) / 100` (que da 1.005 → 1).
 */
function redondearA2Decimales(valor: number): number {
  return Number(`${Math.round(Number(`${valor}e2`))}e-2`);
}

export function calcularTotal(items: ItemCarrito[]): number {
  let total = 0;

  for (const item of items) {
    validarItem(item);
    const descuento = item.descuento ?? 0;
    total += item.precio * item.cantidad * (1 - descuento);
  }

  return redondearA2Decimales(total);
}
