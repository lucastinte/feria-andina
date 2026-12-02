import { createHash } from 'node:crypto';
import type { RequestHandler, Response } from 'express';
import type { Consultor } from '../baseDeDatos.js';
import { ErrorDeNegocio } from '../errores/ErrorDeNegocio.js';

/** En la base se guarda solo el hash del token: si se filtra la tabla, los tokens no sirven. */
export function hashDeToken(token: string): string {
  return createHash('sha256').update(token).digest('hex');
}

/**
 * Identifica a la cooperativa que hace la petición con `Authorization: Bearer <token>`.
 * Si el token es válido, deja su id en `res.locals.cooperativaId`.
 * @throws ErrorDeNegocio 401 si falta el token o no corresponde a ninguna cooperativa.
 */
export function autenticarCooperativa(db: Consultor): RequestHandler {
  return async (req, res, next) => {
    const [esquema, token] = (req.get('authorization') ?? '').split(' ');
    if (esquema !== 'Bearer' || !token) throw new ErrorDeNegocio(401, 'Falta identificarse');

    const { rows } = await db.query('SELECT id FROM cooperativas WHERE token_hash = $1', [hashDeToken(token)]);
    if (rows.length === 0) throw new ErrorDeNegocio(401, 'Credenciales inválidas');

    res.locals.cooperativaId = Number(rows[0]?.id);
    next();
  };
}

/** Id de la cooperativa autenticada. Usar solo en rutas que pasan por autenticarCooperativa. */
export function cooperativaAutenticada(res: Response): number {
  const id: unknown = res.locals.cooperativaId;
  if (typeof id !== 'number') throw new Error('La ruta no pasó por autenticarCooperativa');
  return id;
}
