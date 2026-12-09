import { randomBytes } from 'node:crypto';
import { Router } from 'express';
import type { Consultor } from '../baseDeDatos.js';
import { ErrorDeNegocio } from '../errores/ErrorDeNegocio.js';
import { type Rol, hashDeToken, tokenDe } from './autenticar.js';
import { hashearClave, verificarClave } from './clave.js';
import { normalizarTelefono } from './normalizarTelefono.js';

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const CLAVE_MINIMA = 8;

function esObjeto(valor: unknown): valor is Record<string, unknown> {
  return typeof valor === 'object' && valor !== null && !Array.isArray(valor);
}

function texto(valor: unknown): string {
  return typeof valor === 'string' ? valor.trim() : '';
}

async function abrirSesion(db: Consultor, fila: Record<string, unknown>) {
  const token = randomBytes(32).toString('base64url');
  await db.query('INSERT INTO sesiones (token_hash, usuario_id) VALUES ($1, $2)', [hashDeToken(token), fila.id]);
  return {
    token,
    usuario: {
      id: Number(fila.id),
      nombre: String(fila.nombre),
      rol: fila.rol as Rol,
      cooperativaId: fila.cooperativa_id === null ? null : Number(fila.cooperativa_id),
    },
  };
}

/**
 * Login simple con dos roles (RF1).
 *
 * - POST /auth/login    { email, clave }                       → 200 { token, usuario } · 400 · 401
 * - POST /auth/registro { nombre, email, telefono, clave }     → 201 { token, usuario } · 400 · 409 (solo compradores)
 * - POST /auth/logout   Authorization: Bearer <token>          → 204
 *
 * Un email o una clave incorrectos responden el mismo 401, para no revelar qué cuentas existen.
 */
export function crearRutasAuth(db: Consultor): Router {
  const router = Router();

  router.post('/auth/login', async (req, res) => {
    const body = esObjeto(req.body) ? req.body : {};
    const email = texto(body.email).toLowerCase();
    const clave = typeof body.clave === 'string' ? body.clave : '';
    if (!email || !clave) throw new ErrorDeNegocio(400, 'Email y clave son obligatorios');

    const { rows } = await db.query(
      'SELECT id, nombre, rol, cooperativa_id, clave_hash FROM usuarios WHERE email = $1',
      [email],
    );
    const fila = rows[0];
    if (!fila || !(await verificarClave(clave, String(fila.clave_hash)))) {
      throw new ErrorDeNegocio(401, 'Email o clave incorrectos');
    }
    res.json(await abrirSesion(db, fila));
  });

  router.post('/auth/registro', async (req, res) => {
    const body = esObjeto(req.body) ? req.body : {};
    const nombre = texto(body.nombre);
    const email = texto(body.email).toLowerCase();
    const telefono = normalizarTelefono(texto(body.telefono));
    const clave = typeof body.clave === 'string' ? body.clave : '';
    if (!nombre) throw new ErrorDeNegocio(400, 'El nombre es obligatorio');
    if (!EMAIL.test(email)) throw new ErrorDeNegocio(400, 'Email inválido');
    if (!telefono) throw new ErrorDeNegocio(400, 'Teléfono inválido');
    if (clave.length < CLAVE_MINIMA) throw new ErrorDeNegocio(400, `La clave necesita al menos ${CLAVE_MINIMA} caracteres`);

    const { rows } = await db.query(
      `INSERT INTO usuarios (email, clave_hash, nombre, telefono, rol)
       VALUES ($1, $2, $3, $4, 'comprador')
       ON CONFLICT (email) DO NOTHING
       RETURNING id, nombre, rol, cooperativa_id`,
      [email, await hashearClave(clave), nombre, telefono],
    );
    const fila = rows[0];
    if (!fila) throw new ErrorDeNegocio(409, 'Ya existe una cuenta con ese email');
    res.status(201).json(await abrirSesion(db, fila));
  });

  router.post('/auth/logout', async (req, res) => {
    const token = tokenDe(req.get('authorization'));
    if (token) await db.query('DELETE FROM sesiones WHERE token_hash = $1', [hashDeToken(token)]);
    res.status(204).end();
  });

  return router;
}
