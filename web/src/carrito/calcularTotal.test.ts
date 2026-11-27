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

  // --- Casos borde agregados en la revisión (no estaban en el prompt) ---

  it('lanza "Cantidad inválida" si la cantidad no es un número finito', () => {
    expect(() => calcularTotal([{ precio: 100, cantidad: NaN }])).toThrow('Cantidad inválida');
    expect(() => calcularTotal([{ precio: 100, cantidad: Infinity }])).toThrow('Cantidad inválida');
  });

  it.each([1.5, 15, -0.2, NaN])('lanza "Descuento inválido" si el descuento es %s', (descuento) => {
    expect(() => calcularTotal([{ precio: 1000, cantidad: 1, descuento }])).toThrow(
      'Descuento inválido',
    );
  });

  it('acepta los extremos del descuento: 0 y 1', () => {
    expect(calcularTotal([{ precio: 1000, cantidad: 1, descuento: 0 }])).toBe(1000);
    expect(calcularTotal([{ precio: 1000, cantidad: 1, descuento: 1 }])).toBe(0);
  });

  it.each([-500, NaN])('lanza "Precio inválido" si el precio es %s', (precio) => {
    expect(() => calcularTotal([{ precio, cantidad: 1 }])).toThrow('Precio inválido');
  });

  it('redondea bien los medios centavos (1.005 → 1.01, 10.075 → 10.08)', () => {
    expect(calcularTotal([{ precio: 1.005, cantidad: 1 }])).toBe(1.01);
    expect(calcularTotal([{ precio: 10.075, cantidad: 1 }])).toBe(10.08);
  });

  it('suma varios productos y redondea solo al final', () => {
    // 0.1 x 3 = 0.30000000000000004 en coma flotante
    expect(calcularTotal([{ precio: 0.1, cantidad: 3 }, { precio: 0.2, cantidad: 1 }])).toBe(0.5);
  });
});
