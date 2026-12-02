import type { Consultor } from '../baseDeDatos.js';
import { ErrorDeNegocio } from '../errores/ErrorDeNegocio.js';
import { buscarPedido } from './pedidosRepositorio.js';
import type { Pedido } from './tipos.js';

/**
 * Devuelve un pedido completo de la cooperativa autenticada.
 * @throws ErrorDeNegocio 404 si no existe o es de otra cooperativa: responder 403 confirmaría que existe.
 */
export async function obtenerPedido(db: Consultor, id: number, cooperativaId: number): Promise<Pedido> {
  const pedido = await buscarPedido(db, id, cooperativaId);
  if (!pedido) throw new ErrorDeNegocio(404, 'Pedido no encontrado');
  return pedido;
}
