import { Router } from 'express';
import type { BaseDeDatos } from '../baseDeDatos.js';
import { ErrorDeNegocio } from '../errores/ErrorDeNegocio.js';
import { aEnteroPositivo } from '../validaciones/aEnteroPositivo.js';
import { cambiarEstadoPedido } from './cambiarEstadoPedido.js';
import { crearPedido } from './crearPedido.js';
import { obtenerPedido } from './obtenerPedido.js';
import { validarCambioEstado } from './validarCambioEstado.js';
import { validarCrearPedido } from './validarCrearPedido.js';

function validarIdPedido(valor: unknown): number {
  const id = aEnteroPositivo(valor);
  if (id === undefined) throw new ErrorDeNegocio(400, 'id de pedido inválido');
  return id;
}

/**
 * Rutas de pedidos. Contrato completo en docs/api-pedidos.md.
 *
 * - POST  /pedidos             → 201 Pedido · 400 · 404 · 409
 * - GET   /pedidos/:id         → 200 Pedido · 400 · 404
 * - PATCH /pedidos/:id/estado  → 200 Pedido · 400 · 404 · 409
 */
export function crearRutasPedidos(db: BaseDeDatos): Router {
  const router = Router();

  router.post('/pedidos', async (req, res) => {
    const nuevo = validarCrearPedido(req.body);
    res.status(201).json(await crearPedido(db, nuevo));
  });

  router.get('/pedidos/:id', async (req, res) => {
    const id = validarIdPedido(req.params.id);
    res.json(await obtenerPedido(db, id));
  });

  router.patch('/pedidos/:id/estado', async (req, res) => {
    const id = validarIdPedido(req.params.id);
    const estado = validarCambioEstado(req.body);
    res.json(await cambiarEstadoPedido(db, id, estado));
  });

  return router;
}
