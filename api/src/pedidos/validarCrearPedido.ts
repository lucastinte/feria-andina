import { ErrorDeNegocio } from '../errores/ErrorDeNegocio.js';
import { esIdValido } from '../validaciones/esIdValido.js';
import type { NuevoPedido } from './tipos.js';

const TELEFONO = /^\d{8,15}$/;

function esObjeto(valor: unknown): valor is Record<string, unknown> {
  return typeof valor === 'object' && valor !== null && !Array.isArray(valor);
}

function textoNoVacio(valor: unknown): string | undefined {
  return typeof valor === 'string' && valor.trim() !== '' ? valor.trim() : undefined;
}

function invalido(mensaje: string): never {
  throw new ErrorDeNegocio(400, mensaje);
}

/**
 * Valida el body de POST /pedidos (docs/api-pedidos.md, sección 4) y devuelve los datos limpios.
 * @throws ErrorDeNegocio 400 con el primer problema encontrado.
 */
export function validarCrearPedido(body: unknown): NuevoPedido {
  if (!esObjeto(body)) invalido('El pedido tiene que ser un objeto JSON');

  if (body.cooperativaId === undefined) invalido('cooperativaId es obligatorio');
  if (!esIdValido(body.cooperativaId)) invalido('cooperativaId inválido');

  const comprador = esObjeto(body.comprador) ? body.comprador : {};
  const nombre = textoNoVacio(comprador.nombre);
  const telefono = textoNoVacio(comprador.telefono);
  if (!nombre || !telefono) invalido('El comprador necesita nombre y teléfono');
  if (!TELEFONO.test(telefono)) invalido('Teléfono inválido');

  if (!Array.isArray(body.items) || body.items.length === 0) {
    invalido('El pedido necesita al menos un producto');
  }

  const items = body.items.map((item: unknown) => {
    const { productoId, cantidad } = esObjeto(item) ? item : {};
    if (!esIdValido(productoId)) invalido('productoId inválido');
    if (!esIdValido(cantidad)) invalido('Cantidad inválida');
    return { productoId, cantidad };
  });

  const ids = new Set(items.map((item) => item.productoId));
  if (ids.size !== items.length) invalido('Hay productos repetidos en el pedido');

  return { cooperativaId: body.cooperativaId, comprador: { nombre, telefono }, items };
}
