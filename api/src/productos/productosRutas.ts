import { Router } from 'express';
import type { BaseDeDatos } from '../baseDeDatos.js';
import { listarProductos } from './listarProductos.js';
import { validarConsultaProductos } from './validarConsultaProductos.js';

/**
 * Rutas de productos.
 *
 * GET /productos?cooperativaId=3&pagina=2
 * - 200 → `Producto[]` (hasta 20; puede venir vacío).
 * - 400 → `{ error }` si cooperativaId falta o no es válido, o si pagina no es válida.
 * - 500 → `{ error: "Error interno del servidor" }`, sin detalles de la base.
 *
 * Contrato completo en docs/api-productos.md.
 */
export function crearRutasProductos(db: BaseDeDatos): Router {
  const router = Router();

  // Express 5 pasa al manejador de errores lo que lance una función async.
  router.get('/productos', async (req, res) => {
    const consulta = validarConsultaProductos(req.query);
    res.json(await listarProductos(db, consulta));
  });

  return router;
}
