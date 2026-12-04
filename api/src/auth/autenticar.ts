import { createHash } from 'node:crypto';
import type { RequestHandler, Response } from 'express';
import type { Consultor } from '../baseDeDatos.js';
import { ErrorDeNegocio } from '../errores/ErrorDeNegocio.js';

export type Rol = 'cooperativa' | 'comprador';

export interface UsuarioAutenticado {
  id: number;
  nombre: string;
  rol: Rol;
  cooperativaId: number | null;
}

/** En la base se guarda solo el hash del token: si se filtra la tabla, los tokens no sirven. */
export function hashDeToken(token: string): string {
  return createHash('sha256').update(token).digest('hex');
}

/** Lee el token de `Authorization: Bearer <token>`. */
export function tokenDe(cabecera: string | undefined): string | undefined {
  const [esquema, token] = (cabecera ?? '').split(' ');
  return esquema === 'Bearer' && token ? token : undefined;
}

/**
 * Exige una sesión vigente con el rol indicado y deja el usuario en `res.locals.usuario`.
 * @throws ErrorDeNegocio 401 si falta el token, no existe o venció; 403 si el rol no corresponde.
 */
export function autenticar(db: Consultor, rol: Rol): RequestHandler {
  return async (req, res, next) => {
    const token = tokenDe(req.get('authorization'));
    if (!token) throw new ErrorDeNegocio(401, 'Falta identificarse');

    const { rows } = await db.query(
      `SELECT u.id, u.nombre, u.rol, u.cooperativa_id
         FROM sesiones s JOIN usuarios u ON u.id = s.usuario_id
        WHERE s.token_hash = $1 AND s.expira_en > now()`,
      [hashDeToken(token)],
    );
    const fila = rows[0];
    if (!fila) throw new ErrorDeNegocio(401, 'Credenciales inválidas');
    if (fila.rol !== rol) {
      throw new ErrorDeNegocio(403, rol === 'cooperativa' ? 'Solo para cooperativas' : 'Solo para compradores');
    }

    const usuario: UsuarioAutenticado = {
      id: Number(fila.id),
      nombre: String(fila.nombre),
      rol,
      cooperativaId: fila.cooperativa_id === null ? null : Number(fila.cooperativa_id),
    };
    res.locals.usuario = usuario;
    next();
  };
}

function usuarioDe(res: Response): UsuarioAutenticado {
  const usuario = res.locals.usuario as UsuarioAutenticado | undefined;
  if (!usuario) throw new Error('La ruta no pasó por autenticar');
  return usuario;
}

/** Id de la cooperativa autenticada. Usar solo después de `autenticar(db, 'cooperativa')`. */
export function cooperativaAutenticada(res: Response): number {
  const { cooperativaId } = usuarioDe(res);
  if (cooperativaId === null) throw new Error('El usuario no es de una cooperativa');
  return cooperativaId;
}

/** Id del comprador autenticado. Usar solo después de `autenticar(db, 'comprador')`. */
export function compradorAutenticado(res: Response): number {
  return usuarioDe(res).id;
}
