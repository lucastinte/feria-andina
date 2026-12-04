import { Router } from 'express';
import type { BaseDeDatos } from '../baseDeDatos.js';
import { autenticar, compradorAutenticado, cooperativaAutenticada } from '../auth/autenticar.js';
import { ErrorDeNegocio } from '../errores/ErrorDeNegocio.js';
import { aEnteroPositivo } from '../validaciones/aEnteroPositivo.js';
import { cambiarEstadoPedido } from './cambiarEstadoPedido.js';
import { crearPedido } from './crearPedido.js';
import { obtenerPedido } from './obtenerPedido.js';
import { listarPedidos } from './pedidosRepositorio.js';
import { ESTADOS, type Estado } from './tipos.js';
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
 * - POST  /pedidos             → 201 Pedido · 400 · 401 · 403 · 404 · 409 — comprador (RF3)
 * - GET   /pedidos?estado=     → 200 Pedido[] · 400 · 401 · 403 — cooperativa: sus pedidos
 * - GET   /pedidos/:id         → 200 Pedido · 400 · 401 · 403 · 404 — cooperativa
 * - PATCH /pedidos/:id/estado  → 200 Pedido · 400 · 401 · 403 · 404 · 409 — cooperativa (RF4)
 *
 * Una cooperativa solo ve y cambia sus pedidos (OWASP A01): uno ajeno responde 404.
 */
export function crearRutasPedidos(db: BaseDeDatos): Router {
  const router = Router();
  const soloCooperativa = autenticar(db, 'cooperativa');
  const soloComprador = autenticar(db, 'comprador');

  router.post('/pedidos', soloComprador, async (req, res) => {
    const nuevo = validarCrearPedido(req.body);
    res.status(201).json(await crearPedido(db, nuevo, compradorAutenticado(res)));
  });

  router.get('/pedidos', soloCooperativa, async (req, res) => {
    const { estado } = req.query;
    if (estado !== undefined && !(ESTADOS as readonly unknown[]).includes(estado)) {
      throw new ErrorDeNegocio(400, 'Estado inválido');
    }
    res.json(await listarPedidos(db, cooperativaAutenticada(res), estado as Estado | undefined));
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
