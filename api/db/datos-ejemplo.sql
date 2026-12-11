-- Datos inventados para probar el MVP en local (npm run db:reset). NO usar en producción.
-- Usuarios de demo, todos con la clave: feria2026
--   rosa@manosdelaquebrada.test   cooperativa 1 (Manos de la Quebrada)
--   juan@quinoadelaltiplano.test  cooperativa 2 (Quinoa del Altiplano)
--   ana@compradora.test           compradora

INSERT INTO cooperativas (id, nombre, localidad) VALUES
  (1, 'Manos de la Quebrada', 'Humahuaca'),
  (2, 'Quinoa del Altiplano', 'Abra Pampa');

INSERT INTO productos (id, cooperativa_id, nombre, precio, stock, tecnica) VALUES
  (1, 1, 'Poncho de llama', 45000.00, 3, 'telar'),
  (2, 1, 'Gorro de alpaca', 12500.00, 0, 'tejido a mano'),
  (3, 1, 'Medias de llama', 6800.50, 12, 'tejido a mano'),
  (4, 1, 'Chalina de vicuña', 38000.00, 2, 'telar'),
  (5, 1, 'Tapiz tejido en telar', 62000.00, 1, 'telar'),
  (6, 2, 'Quinoa blanca 1 kg', 3200.00, 40, NULL),
  (7, 2, 'Harina de quinoa 500 g', 2100.00, 0, NULL);

-- Hash scrypt de "feria2026" (con sal fija solo para estos datos de demo).
INSERT INTO usuarios (id, email, clave_hash, nombre, telefono, rol, cooperativa_id) VALUES
  (1, 'rosa@manosdelaquebrada.test', 'scrypt$6665726961616e64696e6164656d6f31$12e2f96d7b059689caa87ea14950ba256b630ed77ab14d88805792abd0f8c74359216b037072ee0485aa816db7ca454c6d8a92c4480637679a03571ab306a823', 'Rosa Vilte', '3885550001', 'cooperativa', 1),
  (2, 'juan@quinoadelaltiplano.test', 'scrypt$6665726961616e64696e6164656d6f31$12e2f96d7b059689caa87ea14950ba256b630ed77ab14d88805792abd0f8c74359216b037072ee0485aa816db7ca454c6d8a92c4480637679a03571ab306a823', 'Juan Mamaní', '3885550002', 'cooperativa', 2),
  (3, 'ana@compradora.test', 'scrypt$6665726961616e64696e6164656d6f31$12e2f96d7b059689caa87ea14950ba256b630ed77ab14d88805792abd0f8c74359216b037072ee0485aa816db7ca454c6d8a92c4480637679a03571ab306a823', 'Ana Quispe', '3885551234', 'comprador', NULL);

-- Pedidos de los últimos meses para que el panel de ventas tenga datos.
INSERT INTO pedidos (id, cooperativa_id, comprador_id, comprador_nombre, comprador_telefono, estado, total, creado_en) VALUES
  (1, 1, 3, 'Ana Quispe', '3885551234', 'entregado', 90000.00, '2026-10-05 15:00-03'),
  (2, 1, 3, 'Ana Quispe', '3885551234', 'entregado', 31800.50, '2026-10-20 11:30-03'),
  (3, 1, 3, 'Ana Quispe', '3885551234', 'entregado', 57500.00, '2026-11-08 17:10-03'),
  (4, 1, 3, 'Ana Quispe', '3885551234', 'cancelado', 62000.00, '2026-11-15 09:00-03'),
  (5, 1, 3, 'Ana Quispe', '3885551234', 'preparado', 38000.00, '2026-12-02 18:40-03'),
  (6, 1, 3, 'Ana Quispe', '3885551234', 'recibido', 13601.00, '2026-12-03 10:15-03'),
  (7, 2, 3, 'Ana Quispe', '3885551234', 'entregado', 16000.00, '2026-11-20 12:00-03');

INSERT INTO items_pedido (pedido_id, producto_id, cantidad, precio_unitario) VALUES
  (1, 1, 2, 45000.00),
  (2, 2, 2, 12500.00), (2, 3, 1, 6800.50),
  (3, 1, 1, 45000.00), (3, 2, 1, 12500.00),
  (4, 5, 1, 62000.00),
  (5, 4, 1, 38000.00),
  (6, 3, 2, 6800.50),
  (7, 6, 5, 3200.00);

SELECT setval('cooperativas_id_seq', (SELECT MAX(id) FROM cooperativas));
SELECT setval('productos_id_seq', (SELECT MAX(id) FROM productos));
SELECT setval('usuarios_id_seq', (SELECT MAX(id) FROM usuarios));
SELECT setval('pedidos_id_seq', (SELECT MAX(id) FROM pedidos));
