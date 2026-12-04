import type { BaseDeDatos } from '../baseDeDatos.js';
import { ErrorDeNegocio } from '../errores/ErrorDeNegocio.js';
import { ajustarStock } from '../productos/productosRepositorio.js';
import { obtenerPedido } from './obtenerPedido.js';
import { actualizarEstadoPedido, bloquearEstadoPedido } from './pedidosRepositorio.js';
import { puedeCambiarEstado } from './puedeCambiarEstado.js';
import type { Estado, Pedido } from './tipos.js';

/**
 * Cambia el estado de un pedido respetando la tabla de transiciones.
 * Si pasa a `cancelado`, devuelve el stock de cada ítem.
 * @throws ErrorDeNegocio 404 si el pedido no existe o es de otra cooperativa;
 *   409 si la transición no está permitida.
 */
export async function cambiarEstadoPedido(
  db: BaseDeDatos,
  id: number,
  cooperativaId: number,
  nuevo: Estado,
): Promise<Pedido> {
  return db.transaccion(async (tx) => {
    const actual = await bloquearEstadoPedido(tx, id, cooperativaId);
    if (!actual) throw new ErrorDeNegocio(404, 'Pedido no encontrado');
    if (!puedeCambiarEstado(actual, nuevo)) {
      throw new ErrorDeNegocio(409, `No se puede pasar de ${actual} a ${nuevo}`);
    }

    await actualizarEstadoPedido(tx, id, nuevo);
    const pedido = await obtenerPedido(tx, id, cooperativaId);
    if (nuevo === 'cancelado') {
      for (const item of pedido.items) {
        await ajustarStock(tx, item.productoId, item.cantidad);
      }
    }
    return pedido;
  });
}
