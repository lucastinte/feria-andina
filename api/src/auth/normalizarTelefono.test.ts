import { describe, expect, it } from 'vitest';
import { normalizarTelefono } from './normalizarTelefono.js';

describe('normalizarTelefono', () => {
  // Issue #14: el celular autocompleta el teléfono con +, espacios y guiones.
  it.each([
    ['3885551234', '3885551234'],
    ['+54 9 388 555-1234', '5493885551234'],
    ['388 555 1234', '3885551234'],
    ['(388) 555-1234', '3885551234'],
    ['388.555.1234', '3885551234'],
    ['+591 71234567', '59171234567'],
    ['  3885551234  ', '3885551234'],
  ])('acepta %s y lo guarda como %s', (escrito, guardado) => {
    expect(normalizarTelefono(escrito)).toBe(guardado);
  });

  it.each([
    ['menos de 8 dígitos', '1234567'],
    ['más de 15 dígitos', '1234567890123456'],
    ['letras', 'abc12345678'],
    ['un + en el medio', '388+5551234'],
    ['vacío', ''],
  ])('rechaza un teléfono con %s', (_caso, escrito) => {
    expect(normalizarTelefono(escrito)).toBeNull();
  });
});
