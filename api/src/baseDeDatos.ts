import pg from 'pg';

export interface ResultadoConsulta {
  rows: Record<string, unknown>[];
  rowCount?: number | null;
}

/** Ejecuta una consulta con sus valores aparte. Puede ser la base o una transacción en curso. */
export interface Consultor {
  query(texto: string, valores: unknown[]): Promise<ResultadoConsulta>;
}

/** Lo que la API necesita de la base: consultas sueltas y transacciones. */
export interface BaseDeDatos extends Consultor {
  /** Ejecuta `trabajo` en una transacción: si lanza un error, se deshace todo (ROLLBACK). */
  transaccion<T>(trabajo: (tx: Consultor) => Promise<T>): Promise<T>;
}

export interface BaseDeDatosConPool extends BaseDeDatos {
  cerrar(): Promise<void>;
}

/** Crea la conexión a PostgreSQL. La URL sale de DATABASE_URL (ver api/.env.example). */
export function crearBaseDeDatos(urlConexion: string): BaseDeDatosConPool {
  const pool = new pg.Pool({ connectionString: urlConexion });

  return {
    async query(texto, valores) {
      const { rows, rowCount } = await pool.query(texto, valores);
      return { rows, rowCount };
    },

    async transaccion(trabajo) {
      const cliente = await pool.connect();
      let conexionRota = false;
      try {
        await cliente.query('BEGIN');
        const resultado = await trabajo({
          async query(texto, valores) {
            const { rows, rowCount } = await cliente.query(texto, valores);
            return { rows, rowCount };
          },
        });
        await cliente.query('COMMIT');
        return resultado;
      } catch (error) {
        try {
          await cliente.query('ROLLBACK');
        } catch {
          // Si ni el ROLLBACK funciona, la conexión quedó inutilizable: se descarta del pool.
          conexionRota = true;
        }
        throw error;
      } finally {
        cliente.release(conexionRota);
      }
    },

    async cerrar() {
      await pool.end();
    },
  };
}
