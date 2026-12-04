import type { Estado } from './tipos.js';

/** Transiciones permitidas (RF4): recibido → preparado → entregado, en ese orden. `entregado` y `cancelado` son finales. */
const TRANSICIONES: Record<Estado, readonly Estado[]> = {
  recibido: ['preparado', 'cancelado'],
  preparado: ['entregado', 'cancelado'],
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
