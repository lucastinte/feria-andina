import type { ErrorRequestHandler } from 'express';
import { ErrorDeNegocio } from './ErrorDeNegocio.js';

/**
 * Middleware final de errores.
 * - ErrorDeNegocio → su código HTTP y `{ error }` con el mensaje.
 * - Body que no es JSON válido (lo detecta express.json) → 400.
 * - Cualquier otro error → 500 con un mensaje genérico. El detalle va al log, nunca al cliente.
 */
export const manejarErrores: ErrorRequestHandler = (err, _req, res, _next) => {
  if (err instanceof ErrorDeNegocio) {
    res.status(err.status).json({ error: err.message });
    return;
  }
  if (typeof err === 'object' && err !== null && 'type' in err && err.type === 'entity.parse.failed') {
    res.status(400).json({ error: 'El cuerpo no es un JSON válido' });
    return;
  }
  console.error(err);
  res.status(500).json({ error: 'Error interno del servidor' });
};
