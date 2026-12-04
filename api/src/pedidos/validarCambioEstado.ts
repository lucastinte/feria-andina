import { ErrorDeNegocio } from '../errores/ErrorDeNegocio.js';
import { ESTADOS, type Estado } from './tipos.js';

function esEstado(valor: unknown): valor is Estado {
  return typeof valor === 'string' && (ESTADOS as readonly string[]).includes(valor);
}

/**
 * Valida el body de PATCH /pedidos/:id/estado.
 * @throws ErrorDeNegocio 400 si `estado` falta o no es uno de los 4 válidos.
 */
export function validarCambioEstado(body: unknown): Estado {
  const estado = typeof body === 'object' && body !== null ? (body as Record<string, unknown>).estado : undefined;
  if (!esEstado(estado)) throw new ErrorDeNegocio(400, 'Estado inválido');
  return estado;
}
