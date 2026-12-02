import { describe, expect, it } from 'vitest';
import { puedeCambiarEstado } from './puedeCambiarEstado.js';
import { ESTADOS, type Estado } from './tipos.js';

describe('puedeCambiarEstado', () => {
  const permitidas: [Estado, Estado][] = [
    ['pendiente', 'confirmado'],
    ['pendiente', 'cancelado'],
    ['confirmado', 'entregado'],
    ['confirmado', 'cancelado'],
  ];

  it.each(permitidas)('permite %s → %s', (actual, nuevo) => {
    expect(puedeCambiarEstado(actual, nuevo)).toBe(true);
  });

  // Todas las combinaciones que no están en la tabla: 16 posibles - 4 permitidas = 12.
  const prohibidas = ESTADOS.flatMap((actual) => ESTADOS.map((nuevo) => [actual, nuevo] as const)).filter(
    ([actual, nuevo]) => !permitidas.some(([a, n]) => a === actual && n === nuevo),
  );

  it('hay 12 transiciones prohibidas', () => {
    expect(prohibidas).toHaveLength(12);
  });

  it.each(prohibidas)('no permite %s → %s', (actual, nuevo) => {
    expect(puedeCambiarEstado(actual, nuevo)).toBe(false);
  });
});
