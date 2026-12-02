import type { Consultor } from '../baseDeDatos.js';
import { ErrorDeNegocio } from '../errores/ErrorDeNegocio.js';
import { buscarPedido } from './pedidosRepositorio.js';
import type { Pedido } from './tipos.js';

/**
 * Devuelve un pedido completo.
 * @throws ErrorDeNegocio 404 si no existe.
 */
export async function obtenerPedido(db: Consultor, id: number): Promise<Pedido> {
  const pedido = await buscarPedido(db, id);
  if (!pedido) throw new ErrorDeNegocio(404, 'Pedido no encontrado');
  return pedido;
}
