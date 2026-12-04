-- Datos inventados para probar el catálogo en local.
-- Uso: psql "$DATABASE_URL" -f api/db/datos-ejemplo.sql

INSERT INTO cooperativas (id, nombre, localidad) VALUES
  (1, 'Tejedoras de la Puna', 'Abra Pampa'),
  (2, 'Quinoa del Altiplano', 'Cieneguillas')
ON CONFLICT (id) DO NOTHING;

INSERT INTO productos (cooperativa_id, nombre, precio, stock) VALUES
  (1, 'Poncho de llama', 45000.00, 3),
  (1, 'Gorro de alpaca', 12500.00, 0),
  (1, 'Medias de llama', 6800.50, 12),
  (2, 'Quinoa blanca 1 kg', 3200.00, 40),
  (2, 'Harina de quinoa 500 g', 2100.00, 0);

SELECT setval('cooperativas_id_seq', (SELECT MAX(id) FROM cooperativas));
