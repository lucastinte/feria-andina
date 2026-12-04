import { Router } from 'express';
import type { Consultor } from '../baseDeDatos.js';

/** GET /cooperativas → 200 [{ id, nombre, localidad }], ordenadas por nombre. Público: lo usa el comprador. */
export function crearRutasCooperativas(db: Consultor): Router {
  const router = Router();
  router.get('/cooperativas', async (_req, res) => {
    const { rows } = await db.query('SELECT id, nombre, localidad FROM cooperativas ORDER BY nombre, id', []);
    res.json(rows.map((f) => ({ id: Number(f.id), nombre: String(f.nombre), localidad: String(f.localidad) })));
  });
  return router;
}
