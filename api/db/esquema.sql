-- Esquema de Feria Andina (PostgreSQL 16).
-- Uso: npm run db:reset (borra y recrea la base de desarrollo con los datos de ejemplo).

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
  stock          INTEGER NOT NULL CHECK (stock >= 0),
  -- Técnica para filtrar el catálogo (null = sin técnica, por ejemplo alimentos).
  tecnica        TEXT CHECK (tecnica IN ('telar', 'tejido a mano', 'cerámica')),
  -- Baja lógica: un producto borrado deja de verse, pero los pedidos viejos lo siguen nombrando.
  activo         BOOLEAN NOT NULL DEFAULT true
);

-- GET /productos filtra por cooperativa y ordena por nombre: este índice cubre esa consulta.
CREATE INDEX IF NOT EXISTS productos_cooperativa_nombre_idx
  ON productos (cooperativa_id, nombre, id);

-- RF1: dos roles. Una cuenta de cooperativa pertenece a una cooperativa; un comprador, a ninguna.
CREATE TABLE IF NOT EXISTS usuarios (
  id             SERIAL PRIMARY KEY,
  email          TEXT NOT NULL UNIQUE,
  clave_hash     TEXT NOT NULL, -- scrypt con sal: nunca la clave en texto
  nombre         TEXT NOT NULL,
  telefono       TEXT,
  rol            TEXT NOT NULL CHECK (rol IN ('cooperativa', 'comprador')),
  cooperativa_id INTEGER REFERENCES cooperativas (id),
  CHECK ((rol = 'cooperativa') = (cooperativa_id IS NOT NULL))
);

-- Sesiones de login: se guarda solo el hash SHA-256 del token, y vencen.
CREATE TABLE IF NOT EXISTS sesiones (
  token_hash TEXT PRIMARY KEY,
  usuario_id INTEGER NOT NULL REFERENCES usuarios (id) ON DELETE CASCADE,
  expira_en  TIMESTAMPTZ NOT NULL DEFAULT now() + interval '7 days'
);

-- Pedidos (docs/openapi.yaml). Un pedido es de una sola cooperativa.
CREATE TABLE IF NOT EXISTS pedidos (
  id                 SERIAL PRIMARY KEY,
  cooperativa_id     INTEGER NOT NULL REFERENCES cooperativas (id),
  comprador_id       INTEGER REFERENCES usuarios (id),
  comprador_nombre   TEXT NOT NULL,
  comprador_telefono TEXT NOT NULL,
  estado             TEXT NOT NULL DEFAULT 'recibido'
                     CHECK (estado IN ('recibido', 'preparado', 'entregado', 'cancelado')),
  total              NUMERIC(12, 2) NOT NULL CHECK (total >= 0),
  creado_en          TIMESTAMPTZ NOT NULL DEFAULT now(),
  actualizado_en     TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS pedidos_cooperativa_idx ON pedidos (cooperativa_id, creado_en);

CREATE TABLE IF NOT EXISTS items_pedido (
  pedido_id       INTEGER NOT NULL REFERENCES pedidos (id) ON DELETE CASCADE,
  producto_id     INTEGER NOT NULL REFERENCES productos (id),
  cantidad        INTEGER NOT NULL CHECK (cantidad >= 1),
  precio_unitario NUMERIC(12, 2) NOT NULL CHECK (precio_unitario >= 0),
  PRIMARY KEY (pedido_id, producto_id)
);
