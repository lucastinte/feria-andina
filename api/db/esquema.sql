-- Esquema mínimo para el catálogo de Feria Andina (PostgreSQL).
-- Uso: psql "$DATABASE_URL" -f api/db/esquema.sql

CREATE TABLE IF NOT EXISTS cooperativas (
  id        SERIAL PRIMARY KEY,
  nombre    TEXT NOT NULL,
  localidad TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS productos (
  id             SERIAL PRIMARY KEY,
  cooperativa_id INTEGER NOT NULL REFERENCES cooperativas (id),
  nombre         TEXT NOT NULL,
  precio         NUMERIC(12, 2) NOT NULL CHECK (precio >= 0),
  stock          INTEGER NOT NULL CHECK (stock >= 0)
);

-- GET /productos filtra por cooperativa y ordena por nombre: este índice cubre esa consulta.
CREATE INDEX IF NOT EXISTS productos_cooperativa_nombre_idx
  ON productos (cooperativa_id, nombre, id);
