import { describe, expect, it } from 'vitest';
import { calcularTotalPedido } from './calcularTotalPedido.js';

describe('calcularTotalPedido', () => {
  it('suma precio × cantidad de cada ítem', () => {
    expect(
      calcularTotalPedido([
        { precioUnitario: 45000, cantidad: 2 },
        { precioUnitario: 3200, cantidad: 1 },
      ]),
    ).toBe(93200);
  });

  it('un pedido sin ítems suma 0', () => {
    expect(calcularTotalPedido([])).toBe(0);
  });

  it('no arrastra errores de coma flotante (0.1 × 3)', () => {
    expect(calcularTotalPedido([{ precioUnitario: 0.1, cantidad: 3 }])).toBe(0.3);
  });

  it('redondea solo al final y bien en el borde de 1.005', () => {
    expect(calcularTotalPedido([{ precioUnitario: 1.005, cantidad: 1 }])).toBe(1.01);
  });

  it('redondea el total, no cada ítem', () => {
    // Redondeando cada ítem daría 0.01 + 0.01 = 0.02; el total real es 0.0144 + 0.0144 = 0.0288 → 0.03.
    expect(
      calcularTotalPedido([
        { precioUnitario: 0.0048, cantidad: 3 },
        { precioUnitario: 0.0048, cantidad: 3 },
      ]),
    ).toBe(0.03);
  });
});
