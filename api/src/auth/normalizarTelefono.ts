const SEPARADORES = /[\s().-]/g;
const DIGITOS = /^\d{8,15}$/;

/**
 * Deja el teléfono solo con dígitos para guardarlo (issue #14).
 * Acepta como lo escribe o autocompleta un celular: `+` al principio, espacios, guiones,
 * puntos y paréntesis. Devuelve `null` si no quedan entre 8 y 15 dígitos o si hay otra cosa (letras, un `+` en el medio).
 */
export function normalizarTelefono(escrito: string): string | null {
  const sinSeparadores = escrito.trim().replace(SEPARADORES, '');
  const digitos = sinSeparadores.startsWith('+') ? sinSeparadores.slice(1) : sinSeparadores;
  return DIGITOS.test(digitos) ? digitos : null;
}
