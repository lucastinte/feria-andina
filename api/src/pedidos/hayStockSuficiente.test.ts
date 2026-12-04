import { describe, expect, it } from 'vitest';
import { hayStockSuficiente } from './hayStockSuficiente.js';

describe('hayStockSuficiente', () => {
  // Límites: con stock 5, pedir 4, 5 y 6.
  it.each([
    [5, 4, true],
    [5, 5, true],
    [5, 6, false],
  ])('con stock %s, pedir %s → %s', (stock, cantidad, esperado) => {
    expect(hayStockSuficiente(stock, cantidad)).toBe(esperado);
  });

  it('con stock 0 no alcanza ni para 1 unidad', () => {
    expect(hayStockSuficiente(0, 1)).toBe(false);
  });
});
