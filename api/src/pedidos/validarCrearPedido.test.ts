import { describe, expect, it } from 'vitest';
import { validarCrearPedido } from './validarCrearPedido.js';

const valido = {
  cooperativaId: 1,
  comprador: { nombre: 'Ana Quispe', telefono: '3885551234' },
  items: [{ productoId: 1, cantidad: 2 }],
};

describe('validarCrearPedido', () => {
  it('devuelve los datos limpios, con el nombre sin espacios de más', () => {
    const resultado = validarCrearPedido({ ...valido, comprador: { nombre: '  Ana  ', telefono: '3885551234' } });
    expect(resultado).toEqual({ ...valido, comprador: { nombre: 'Ana', telefono: '3885551234' } });
  });

  it.each([
    ['undefined', undefined],
    ['null', null],
    ['un arreglo', [valido]],
    ['un texto', 'pedido'],
  ])('rechaza un body que es %s', (_caso, body) => {
    expect(() => validarCrearPedido(body)).toThrow('El pedido tiene que ser un objeto JSON');
  });

  it('pide cooperativaId si falta', () => {
    const { cooperativaId: _, ...sinCooperativa } = valido;
    expect(() => validarCrearPedido(sinCooperativa)).toThrow('cooperativaId es obligatorio');
  });

  it.each([0, -1, 1.5, 2_147_483_648])('rechaza cooperativaId %s', (cooperativaId) => {
    expect(() => validarCrearPedido({ ...valido, cooperativaId })).toThrow('cooperativaId inválido');
  });

  it.each([
    ['sin comprador', undefined],
    ['comprador que no es objeto', 'Ana'],
    ['nombre vacío', { nombre: '   ', telefono: '3885551234' }],
    ['sin teléfono', { nombre: 'Ana' }],
  ])('rechaza %s', (_caso, comprador) => {
    expect(() => validarCrearPedido({ ...valido, comprador })).toThrow('El comprador necesita nombre y teléfono');
  });

  // Límites del teléfono: 8 a 15 dígitos.
  it.each([
    ['1234567', false],
    ['12345678', true],
    ['123456789012345', true],
    ['1234567890123456', false],
    ['388-555-1234', false],
  ])('teléfono %s → válido: %s', (telefono, esValido) => {
    const validar = () => validarCrearPedido({ ...valido, comprador: { nombre: 'Ana', telefono } });
    if (esValido) expect(validar).not.toThrow();
    else expect(validar).toThrow('Teléfono inválido');
  });

  it('rechaza items que no es un arreglo', () => {
    expect(() => validarCrearPedido({ ...valido, items: { productoId: 1 } })).toThrow(
      'El pedido necesita al menos un producto',
    );
  });

  it.each([
    ['un ítem que no es objeto', 7],
    ['productoId como texto', { productoId: '1', cantidad: 1 }],
    ['productoId 0', { productoId: 0, cantidad: 1 }],
  ])('rechaza %s', (_caso, item) => {
    expect(() => validarCrearPedido({ ...valido, items: [item] })).toThrow('productoId inválido');
  });

  // Límites de la cantidad: 0 no, 1 sí; también se rechaza lo que no entra en un INTEGER.
  it.each([
    [0, false],
    [1, true],
    [2_147_483_647, true],
    [2_147_483_648, false],
    [Number.NaN, false],
  ])('cantidad %s → válida: %s', (cantidad, esValida) => {
    const validar = () => validarCrearPedido({ ...valido, items: [{ productoId: 1, cantidad }] });
    if (esValida) expect(validar).not.toThrow();
    else expect(validar).toThrow('Cantidad inválida');
  });
});
