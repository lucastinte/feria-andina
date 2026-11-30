import { ErrorDeNegocio } from '../errores/ErrorDeNegocio.js';
import type { ConsultaProductos } from './tipos.js';

/** Máximo de una columna INTEGER de PostgreSQL: un número más grande haría fallar la consulta con 500. */
const ENTERO_MAXIMO = 2_147_483_647;
const SOLO_DIGITOS = /^[1-9]\d*$/;

function aEnteroPositivo(valor: unknown): number | undefined {
  if (typeof valor !== 'string' || !SOLO_DIGITOS.test(valor)) return undefined;
  const numero = Number(valor);
  return numero <= ENTERO_MAXIMO ? numero : undefined;
}

/**
 * Valida los query params de GET /productos.
 * `cooperativaId` es obligatorio; `pagina` es opcional y vale 1 por defecto.
 * Ambos tienen que ser enteros positivos escritos solo con dígitos.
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

  return { cooperativaId, pagina };
}
