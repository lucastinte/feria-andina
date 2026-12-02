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

-- Cada cooperativa se identifica con un token; acá se guarda solo su hash SHA-256.
-- Generar uno: npm run token:cooperativa -w api -- <idCooperativa>
ALTER TABLE cooperativas ADD COLUMN IF NOT EXISTS token_hash TEXT UNIQUE;

-- Pedidos (docs/api-pedidos.md). Un pedido es de una sola cooperativa.
CREATE TABLE IF NOT EXISTS pedidos (
  id                 SERIAL PRIMARY KEY,
  cooperativa_id     INTEGER NOT NULL REFERENCES cooperativas (id),
  comprador_nombre   TEXT NOT NULL,
  comprador_telefono TEXT NOT NULL,
  estado             TEXT NOT NULL DEFAULT 'pendiente'
                     CHECK (estado IN ('pendiente', 'confirmado', 'entregado', 'cancelado')),
  total              NUMERIC(12, 2) NOT NULL CHECK (total >= 0),
  creado_en          TIMESTAMPTZ NOT NULL DEFAULT now(),
  actualizado_en     TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS pedidos_cooperativa_idx ON pedidos (cooperativa_id);

CREATE TABLE IF NOT EXISTS items_pedido (
  pedido_id       INTEGER NOT NULL REFERENCES pedidos (id) ON DELETE CASCADE,
  producto_id     INTEGER NOT NULL REFERENCES productos (id),
  cantidad        INTEGER NOT NULL CHECK (cantidad >= 1),
  precio_unitario NUMERIC(12, 2) NOT NULL CHECK (precio_unitario >= 0),
  PRIMARY KEY (pedido_id, producto_id)
);
