import { Router } from 'express';
import type { BaseDeDatos } from '../baseDeDatos.js';
import { autenticarCooperativa, cooperativaAutenticada } from '../cooperativas/autenticarCooperativa.js';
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
 * - POST  /pedidos             → 201 Pedido · 400 · 404 · 409 (público: lo usa el comprador)
 * - GET   /pedidos/:id         → 200 Pedido · 400 · 401 · 404
 * - PATCH /pedidos/:id/estado  → 200 Pedido · 400 · 401 · 404 · 409
 *
 * GET y PATCH exigen `Authorization: Bearer <token de la cooperativa>` y solo ven
 * los pedidos de esa cooperativa (OWASP A01). Un pedido ajeno responde 404.
 */
export function crearRutasPedidos(db: BaseDeDatos): Router {
  const router = Router();
  const soloCooperativa = autenticarCooperativa(db);

  router.post('/pedidos', async (req, res) => {
    const nuevo = validarCrearPedido(req.body);
    res.status(201).json(await crearPedido(db, nuevo));
  });

  router.get('/pedidos/:id', soloCooperativa, async (req, res) => {
    const id = validarIdPedido(req.params.id);
    res.json(await obtenerPedido(db, id, cooperativaAutenticada(res)));
  });

  router.patch('/pedidos/:id/estado', soloCooperativa, async (req, res) => {
    const id = validarIdPedido(req.params.id);
    const estado = validarCambioEstado(req.body);
    res.json(await cambiarEstadoPedido(db, id, cooperativaAutenticada(res), estado));
  });

  return router;
}
