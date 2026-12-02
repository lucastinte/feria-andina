// Genera un token nuevo para una cooperativa y guarda solo su hash en la base.
// Uso: npm run token:cooperativa -w api -- <idCooperativa>
// El token se muestra una sola vez: entregáselo a la cooperativa por un canal seguro.
import { randomBytes } from 'node:crypto';
import { crearBaseDeDatos } from '../baseDeDatos.js';
import { aEnteroPositivo } from '../validaciones/aEnteroPositivo.js';
import { hashDeToken } from './autenticarCooperativa.js';

const cooperativaId = aEnteroPositivo(process.argv[2]);
const url = process.env.DATABASE_URL;

if (cooperativaId === undefined) throw new Error('Uso: npm run token:cooperativa -w api -- <idCooperativa>');
if (!url) throw new Error('Falta DATABASE_URL: copiá api/.env.example a api/.env y completalo');

const db = crearBaseDeDatos(url);
try {
  const token = randomBytes(32).toString('base64url');
  const { rowCount } = await db.query('UPDATE cooperativas SET token_hash = $2 WHERE id = $1', [
    cooperativaId,
    hashDeToken(token),
  ]);
  if (!rowCount) throw new Error(`No existe la cooperativa ${cooperativaId}`);
  console.log(`Token de la cooperativa ${cooperativaId} (reemplaza al anterior, guardalo ahora):\n${token}`);
} finally {
  await db.cerrar();
}
