import { ErrorDeNegocio } from '../errores/ErrorDeNegocio.js';
import { aEnteroPositivo } from '../validaciones/aEnteroPositivo.js';
import { esTecnica } from './tecnicas.js';
import type { ConsultaProductos } from './tipos.js';

/**
 * Valida los query params de GET /productos.
 * `cooperativaId` es obligatorio; `pagina` es opcional y vale 1 por defecto.
 * Ambos tienen que ser enteros positivos escritos solo con dígitos.
 * `tecnica` es opcional y tiene que ser una de las de la lista (`TECNICAS`).
 * @throws ErrorDeNegocio 400 si algún dato es inválido.
 */
export function validarConsultaProductos(query: Record<string, unknown>): ConsultaProductos {
  if (query.cooperativaId === undefined) {
    throw new ErrorDeNegocio(400, 'cooperativaId es obligatorio');
  }
  const cooperativaId = aEnteroPositivo(query.cooperativaId);
  if (cooperativaId === undefined) {
    throw new ErrorDeNegocio(400, 'cooperativaId inválido');
  }

  const pagina = query.pagina === undefined ? 1 : aEnteroPositivo(query.pagina);
  if (pagina === undefined) {
    throw new ErrorDeNegocio(400, 'pagina inválida');
  }

  if (query.tecnica === undefined) return { cooperativaId, pagina };
  if (!esTecnica(query.tecnica)) {
    throw new ErrorDeNegocio(400, 'tecnica inválida');
  }
  return { cooperativaId, pagina, tecnica: query.tecnica };
}
