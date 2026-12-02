import type { Estado } from './tipos.js';

/** Transiciones permitidas (docs/api-pedidos.md, sección 1). `entregado` y `cancelado` son finales. */
const TRANSICIONES: Record<Estado, readonly Estado[]> = {
  pendiente: ['confirmado', 'cancelado'],
  confirmado: ['entregado', 'cancelado'],
  entregado: [],
  cancelado: [],
};

/**
 * Indica si un pedido puede pasar de `actual` a `nuevo`.
 * Pasar al mismo estado no es una transición: devuelve `false`.
 */
export function puedeCambiarEstado(actual: Estado, nuevo: Estado): boolean {
  return TRANSICIONES[actual].includes(nuevo);
}
