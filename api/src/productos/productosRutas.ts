import { Router } from 'express';
import { autenticar, cooperativaAutenticada } from '../auth/autenticar.js';
import type { BaseDeDatos } from '../baseDeDatos.js';
import { ErrorDeNegocio } from '../errores/ErrorDeNegocio.js';
import { aEnteroPositivo } from '../validaciones/aEnteroPositivo.js';
import { borrarProducto, crearProducto, modificarProducto } from './gestionarProductos.js';
import { listarProductos } from './listarProductos.js';
import { validarConsultaProductos } from './validarConsultaProductos.js';
import { validarCambiosProducto, validarProductoNuevo } from './validarProducto.js';

function validarIdProducto(valor: unknown): number {
  const id = aEnteroPositivo(valor);
  if (id === undefined) throw new ErrorDeNegocio(400, 'id de producto inválido');
  return id;
}

/**
 * Rutas de productos. Contrato completo en docs/openapi.yaml.
 *
 * - GET    /productos?cooperativaId=3&pagina=2 → 200 Producto[] (hasta 20) · 400 — público
 * - POST   /productos      → 201 Producto · 400 · 401 · 403 — cooperativa (alta, RF2)
 * - PATCH  /productos/:id  → 200 Producto · 400 · 401 · 403 · 404 — cooperativa (modificación)
 * - DELETE /productos/:id  → 204 · 400 · 401 · 403 · 404 — cooperativa (baja lógica)
 *
 * Una cooperativa solo toca sus productos: uno ajeno responde 404 (OWASP A01).
 */
export function crearRutasProductos(db: BaseDeDatos): Router {
  const router = Router();
  const soloCooperativa = autenticar(db, 'cooperativa');

  // Express 5 pasa al manejador de errores lo que lance una función async.
  router.get('/productos', async (req, res) => {
    const consulta = validarConsultaProductos(req.query);
    res.json(await listarProductos(db, consulta));
  });

  router.post('/productos', soloCooperativa, async (req, res) => {
    const datos = validarProductoNuevo(req.body);
    res.status(201).json(await crearProducto(db, cooperativaAutenticada(res), datos));
  });

  router.patch('/productos/:id', soloCooperativa, async (req, res) => {
    const id = validarIdProducto(req.params.id);
    const cambios = validarCambiosProducto(req.body);
    res.json(await modificarProducto(db, cooperativaAutenticada(res), id, cambios));
  });

  router.delete('/productos/:id', soloCooperativa, async (req, res) => {
    const id = validarIdProducto(req.params.id);
    await borrarProducto(db, cooperativaAutenticada(res), id);
    res.status(204).end();
  });

  return router;
}
