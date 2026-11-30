import pg from 'pg';

/** Lo único que la API necesita de la base: ejecutar una consulta con sus valores aparte. */
export interface BaseDeDatos {
  query(texto: string, valores: unknown[]): Promise<{ rows: Record<string, unknown>[] }>;
}

/** Crea la conexión a PostgreSQL. La URL sale de DATABASE_URL (ver api/.env.example). */
export function crearBaseDeDatos(urlConexion: string): BaseDeDatos {
  const pool = new pg.Pool({ connectionString: urlConexion });
  return {
    async query(texto, valores) {
      const resultado = await pool.query(texto, valores);
      return { rows: resultado.rows };
    },
  };
}
