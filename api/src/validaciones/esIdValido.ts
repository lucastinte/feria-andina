import { ENTERO_MAXIMO } from './aEnteroPositivo.js';

/** Indica si un valor del body JSON es un id válido: entero, positivo y que entra en un INTEGER. */
export function esIdValido(valor: unknown): valor is number {
  return typeof valor === 'number' && Number.isInteger(valor) && valor >= 1 && valor <= ENTERO_MAXIMO;
}
