import { describe, expect, it } from 'vitest';
import { validarCambioEstado } from './validarCambioEstado.js';

describe('validarCambioEstado', () => {
  it.each(['pendiente', 'confirmado', 'entregado', 'cancelado'])('acepta %s', (estado) => {
    expect(validarCambioEstado({ estado })).toBe(estado);
  });

  it.each([
    ['un body vacío', undefined],
    ['null', null],
    ['sin estado', {}],
    ['un estado inexistente', { estado: 'volando' }],
    ['mayúsculas', { estado: 'Confirmado' }],
    ['un número', { estado: 1 }],
  ])('rechaza %s', (_caso, body) => {
    expect(() => validarCambioEstado(body)).toThrow('Estado inválido');
  });
});
