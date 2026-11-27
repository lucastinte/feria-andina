import { describe, expect, it } from 'vitest';
import { calcularTotal } from './calcularTotal';

describe('calcularTotal', () => {
  it('devuelve 0 para un carrito vacío', () => {
    expect(calcularTotal([])).toBe(0);
  });

  it('aplica el descuento de un producto', () => {
    // 1500 x 2 = 3000, con 10 % de descuento = 2700
    expect(calcularTotal([{ precio: 1500, cantidad: 2, descuento: 0.1 }])).toBe(2700);
  });

  it('lanza "Cantidad inválida" si alguna cantidad es negativa', () => {
    expect(() =>
      calcularTotal([
        { precio: 100, cantidad: 1 },
        { precio: 200, cantidad: -1 },
      ]),
    ).toThrow('Cantidad inválida');
  });
});
