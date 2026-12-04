import type { BaseDeDatos } from '../baseDeDatos.js';
import { existeCooperativa } from '../cooperativas/cooperativasRepositorio.js';
import { ErrorDeNegocio } from '../errores/ErrorDeNegocio.js';
import { ajustarStock, bloquearProductos } from '../productos/productosRepositorio.js';
import { calcularTotalPedido } from './calcularTotalPedido.js';
import { hayStockSuficiente } from './hayStockSuficiente.js';
import { buscarPedido, insertarPedido } from './pedidosRepositorio.js';
import type { ItemPedido, NuevoPedido, Pedido } from './tipos.js';

/**
 * Crea un pedido en una sola transacción: si algo falla a mitad de camino,
 * no queda stock descontado ni un pedido a medias (OWASP A10).
 *
 * Orden de los errores: 404 (cooperativa o producto inexistente) → 409 (producto de otra cooperativa,
 * stock insuficiente). El body ya viene validado (400) por validarCrearPedido.
 */
export async function crearPedido(db: BaseDeDatos, nuevo: NuevoPedido, compradorId: number): Promise<Pedido> {
  return db.transaccion(async (tx) => {
    if (!(await existeCooperativa(tx, nuevo.cooperativaId))) {
      throw new ErrorDeNegocio(404, 'Cooperativa no encontrada');
    }

    const productos = await bloquearProductos(
      tx,
      nuevo.items.map((item) => item.productoId),
    );
    const porId = new Map(productos.map((producto) => [producto.id, producto]));

    const items: ItemPedido[] = nuevo.items.map(({ productoId, cantidad }) => {
      const producto = porId.get(productoId);
      if (!producto) throw new ErrorDeNegocio(404, 'Producto no encontrado');
      return { productoId, nombre: producto.nombre, cantidad, precioUnitario: producto.precio };
    });

    if (productos.some((producto) => producto.cooperativaId !== nuevo.cooperativaId)) {
      throw new ErrorDeNegocio(409, 'Hay productos que no son de esta cooperativa');
    }
    for (const item of items) {
      if (!hayStockSuficiente(porId.get(item.productoId)?.stock ?? 0, item.cantidad)) {
        throw new ErrorDeNegocio(409, 'Stock insuficiente');
      }
    }

    for (const item of items) {
      await ajustarStock(tx, item.productoId, -item.cantidad);
    }
    const id = await insertarPedido(tx, {
      cooperativaId: nuevo.cooperativaId,
      compradorId,
      comprador: nuevo.comprador,
      items,
      total: calcularTotalPedido(items),
    });

    const pedido = await buscarPedido(tx, id, nuevo.cooperativaId);
    if (!pedido) throw new Error('El pedido recién creado no se encontró');
    return pedido;
  });
}
