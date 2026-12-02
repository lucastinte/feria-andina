import type { Consultor } from '../baseDeDatos.js';

/** Indica si existe la cooperativa con ese id. */
export async function existeCooperativa(db: Consultor, id: number): Promise<boolean> {
  const { rows } = await db.query('SELECT 1 FROM cooperativas WHERE id = $1', [id]);
  return rows.length > 0;
}
