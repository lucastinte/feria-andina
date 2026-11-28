import { describe, expect, it } from "vitest";
import { calcularTotal } from "./calcularTotal";

describe("calcularTotal", () => {
  it("devuelve cero para un carrito vacío", () => {
    expect(calcularTotal([])).toBe(0);
  });

  it("aplica el descuento del producto y redondea el total", () => {
    expect(calcularTotal([{ precio: 100, cantidad: 2, descuento: 0.15 }])).toBe(170);
  });

  it("lanza un error si alguna cantidad es negativa", () => {
    expect(() => calcularTotal([{ precio: 100, cantidad: -1 }])).toThrow(
      new Error("Cantidad inválida"),
    );
  });
});