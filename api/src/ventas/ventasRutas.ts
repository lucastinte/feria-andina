import { Router } from 'express';
import { autenticar, cooperativaAutenticada } from '../auth/autenticar.js';
import type { Consultor } from '../baseDeDatos.js';
import { obtenerVentas } from './obtenerVentas.js';

/** GET /ventas → 200 { porProducto, porMes } · 401 · 403 — solo la cooperativa autenticada ve las suyas. */
export function crearRutasVentas(db: Consultor): Router {
  const router = Router();
  router.get('/ventas', autenticar(db, 'cooperativa'), async (_req, res) => {
    res.json(await obtenerVentas(db, cooperativaAutenticada(res)));
  });
  return router;
}
