/** Máximo de una columna INTEGER de PostgreSQL: un número más grande haría fallar la consulta con 500. */
export const ENTERO_MAXIMO = 2_147_483_647;

const SOLO_DIGITOS = /^[1-9]\d*$/;

/**
 * Convierte un texto (query param o parámetro de ruta) en un entero positivo que entra en un INTEGER.
 * Devuelve `undefined` si no es texto, si tiene algo que no sea un dígito o si se pasa del máximo.
 *
 * @example aEnteroPositivo('42') // 42
 * @example aEnteroPositivo('4.2') // undefined
 */
export function aEnteroPositivo(valor: unknown): number | undefined {
  if (typeof valor !== 'string' || !SOLO_DIGITOS.test(valor)) return undefined;
  const numero = Number(valor);
  return numero <= ENTERO_MAXIMO ? numero : undefined;
}
