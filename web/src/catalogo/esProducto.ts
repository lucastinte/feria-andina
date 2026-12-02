import type { Producto } from '../types';

/** Indica si un dato que llegó de la API tiene la forma de un Producto. */
export function esProducto(dato: unknown): dato is Producto {
  if (typeof dato !== 'object' || dato === null) return false;
  const { id, nombre, precio, stock } = dato as Record<string, unknown>;
  return (
    typeof id === 'number' &&
    typeof nombre === 'string' &&
    typeof precio === 'number' &&
    typeof stock === 'number'
  );
}
