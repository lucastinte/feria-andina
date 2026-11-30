import type { ErrorRequestHandler } from 'express';
import { ErrorDeNegocio } from './ErrorDeNegocio.js';

/**
 * Middleware final de errores.
 * - ErrorDeNegocio → su código HTTP y `{ error }` con el mensaje.
 * - Cualquier otro error → 500 con un mensaje genérico. El detalle va al log, nunca al cliente.
 */
export const manejarErrores: ErrorRequestHandler = (err, _req, res, _next) => {
  if (err instanceof ErrorDeNegocio) {
    res.status(err.status).json({ error: err.message });
    return;
  }
  console.error(err);
  res.status(500).json({ error: 'Error interno del servidor' });
};
