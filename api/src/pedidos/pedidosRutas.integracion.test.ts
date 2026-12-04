import request from 'supertest';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { crearApp } from '../app.js';
import type { BaseDeDatosConPool } from '../baseDeDatos.js';
import {
  TOKEN_COOPERATIVA_1,
  TOKEN_COOPERATIVA_2,
  URL_BASE_PRUEBA,
  comoComprador,
  cantidadDePedidos,
  cargarDatosDePrueba,
  conectarBaseDePrueba,
  stockDe,
} from '../pruebas/baseDePrueba.js';

// Tests de integración: ruta + validación + servicio + PostgreSQL real (base de prueba).
// Se saltean si no está TEST_DATABASE_URL (ver docs/api-pedidos.md, "Tests de integración").
describe.skipIf(!URL_BASE_PRUEBA)('API de pedidos (integración con PostgreSQL)', () => {
  let db: BaseDeDatosConPool;
  let app: ReturnType<typeof crearApp>;

  const comprador = { nombre: 'Ana Quispe', telefono: '3885551234' };
  const comoCooperativa1 = { Authorization: `Bearer ${TOKEN_COOPERATIVA_1}` };

  function pedidoDe(items: { productoId: number; cantidad: number }[], cooperativaId = 1) {
    return { cooperativaId, comprador, items };
  }

  beforeAll(async () => {
    db = await conectarBaseDePrueba(URL_BASE_PRUEBA ?? '');
    app = crearApp(db);
  });

  beforeEach(async () => {
    await cargarDatosDePrueba(db);
  });

  afterAll(async () => {
    await db?.cerrar();
  });

  describe('POST /pedidos', () => {
    it('crea el pedido (201), calcula el total y descuenta el stock', async () => {
      const res = await request(app)
        .post('/pedidos').set(comoComprador)
        .send(pedidoDe([
          { productoId: 1, cantidad: 2 },
          { productoId: 2, cantidad: 1 },
        ]));

      expect(res.status).toBe(201);
      expect(res.body).toMatchObject({
        id: 1,
        cooperativaId: 1,
        comprador,
        estado: 'recibido',
        total: 102500,
        items: [
          { productoId: 1, cantidad: 2, precioUnitario: 45000 },
          { productoId: 2, cantidad: 1, precioUnitario: 12500 },
        ],
      });
      expect(Date.parse(res.body.creadoEn)).not.toBeNaN();
      expect(await stockDe(db, 1)).toBe(1);
      expect(await stockDe(db, 2)).toBe(0);
    });

    it('permite pedir exactamente el stock que hay (límite)', async () => {
      const res = await request(app).post('/pedidos').set(comoComprador).send(pedidoDe([{ productoId: 1, cantidad: 3 }]));

      expect(res.status).toBe(201);
      expect(await stockDe(db, 1)).toBe(0);
    });

    it.each([
      ['cantidad 0', pedidoDe([{ productoId: 1, cantidad: 0 }]), 'Cantidad inválida'],
      ['cantidad decimal', pedidoDe([{ productoId: 1, cantidad: 2.5 }]), 'Cantidad inválida'],
      ['sin productos', pedidoDe([]), 'El pedido necesita al menos un producto'],
      ['teléfono con letras', { ...pedidoDe([{ productoId: 1, cantidad: 1 }]), comprador: { nombre: 'Ana', telefono: 'abc' } }, 'Teléfono inválido'],
      ['producto repetido', pedidoDe([{ productoId: 1, cantidad: 1 }, { productoId: 1, cantidad: 1 }]), 'Hay productos repetidos en el pedido'],
      ['cooperativaId como texto', { ...pedidoDe([{ productoId: 1, cantidad: 1 }]), cooperativaId: '1' }, 'cooperativaId inválido'],
    ])('responde 400 con %s, sin tocar la base', async (_caso, body, mensaje) => {
      const res = await request(app).post('/pedidos').set(comoComprador).send(body);

      expect(res.status).toBe(400);
      expect(res.body).toEqual({ error: mensaje });
      expect(await cantidadDePedidos(db)).toBe(0);
      expect(await stockDe(db, 1)).toBe(3);
    });

    it('responde 409 si no alcanza el stock, sin descontar nada (rollback)', async () => {
      // El poncho tiene stock (3) pero el gorro no (1): no se descuenta ninguno de los dos.
      const res = await request(app)
        .post('/pedidos').set(comoComprador)
        .send(pedidoDe([
          { productoId: 1, cantidad: 1 },
          { productoId: 2, cantidad: 2 },
        ]));

      expect(res.status).toBe(409);
      expect(res.body).toEqual({ error: 'Stock insuficiente' });
      expect(await stockDe(db, 1)).toBe(3);
      expect(await stockDe(db, 2)).toBe(1);
      expect(await cantidadDePedidos(db)).toBe(0);
    });

    it('responde 409 con un producto en stock 0', async () => {
      const res = await request(app).post('/pedidos').set(comoComprador).send(pedidoDe([{ productoId: 3, cantidad: 1 }]));

      expect(res.status).toBe(409);
      expect(res.body).toEqual({ error: 'Stock insuficiente' });
    });

    it('responde 409 si un producto es de otra cooperativa', async () => {
      const res = await request(app).post('/pedidos').set(comoComprador).send(pedidoDe([{ productoId: 4, cantidad: 1 }], 1));

      expect(res.status).toBe(409);
      expect(res.body).toEqual({ error: 'Hay productos que no son de esta cooperativa' });
    });

    it('responde 404 si la cooperativa no existe', async () => {
      const res = await request(app).post('/pedidos').set(comoComprador).send(pedidoDe([{ productoId: 1, cantidad: 1 }], 99));

      expect(res.status).toBe(404);
      expect(res.body).toEqual({ error: 'Cooperativa no encontrada' });
    });

    it('responde 404 si un producto no existe', async () => {
      const res = await request(app).post('/pedidos').set(comoComprador).send(pedidoDe([{ productoId: 999, cantidad: 1 }]));

      expect(res.status).toBe(404);
      expect(res.body).toEqual({ error: 'Producto no encontrado' });
    });

    it('si dos personas compran el último gorro a la vez, solo una lo consigue', async () => {
      const [a, b] = await Promise.all([
        request(app).post('/pedidos').set(comoComprador).send(pedidoDe([{ productoId: 2, cantidad: 1 }])),
        request(app).post('/pedidos').set(comoComprador).send(pedidoDe([{ productoId: 2, cantidad: 1 }])),
      ]);

      expect([a.status, b.status].sort()).toEqual([201, 409]);
      expect(await stockDe(db, 2)).toBe(0);
      expect(await cantidadDePedidos(db)).toBe(1);
    });
  });

  describe('GET /pedidos/:id', () => {
    it('devuelve el pedido (200)', async () => {
      await request(app).post('/pedidos').set(comoComprador).send(pedidoDe([{ productoId: 1, cantidad: 1 }]));

      const res = await request(app).get('/pedidos/1').set(comoCooperativa1);

      expect(res.status).toBe(200);
      expect(res.body).toMatchObject({ id: 1, total: 45000, estado: 'recibido' });
    });

    it('responde 404 si no existe', async () => {
      const res = await request(app).get('/pedidos/999').set(comoCooperativa1);

      expect(res.status).toBe(404);
      expect(res.body).toEqual({ error: 'Pedido no encontrado' });
    });

    it('responde 400 si el id no es un número', async () => {
      const res = await request(app).get('/pedidos/abc').set(comoCooperativa1);

      expect(res.status).toBe(400);
      expect(res.body).toEqual({ error: 'id de pedido inválido' });
    });
  });

  describe('PATCH /pedidos/:id/estado', () => {
    beforeEach(async () => {
      await request(app).post('/pedidos').set(comoComprador).send(pedidoDe([{ productoId: 1, cantidad: 2 }]));
    });

    it('cambia recibido → preparado (200)', async () => {
      const res = await request(app).patch('/pedidos/1/estado').set(comoCooperativa1).send({ estado: 'preparado' });

      expect(res.status).toBe(200);
      expect(res.body.estado).toBe('preparado');
    });

    it('al cancelar, devuelve el stock', async () => {
      expect(await stockDe(db, 1)).toBe(1);

      const res = await request(app).patch('/pedidos/1/estado').set(comoCooperativa1).send({ estado: 'cancelado' });

      expect(res.status).toBe(200);
      expect(await stockDe(db, 1)).toBe(3);
    });

    it('responde 409 si la transición no está permitida (entregado → recibido)', async () => {
      await request(app).patch('/pedidos/1/estado').set(comoCooperativa1).send({ estado: 'preparado' });
      await request(app).patch('/pedidos/1/estado').set(comoCooperativa1).send({ estado: 'entregado' });

      const res = await request(app).patch('/pedidos/1/estado').set(comoCooperativa1).send({ estado: 'recibido' });

      expect(res.status).toBe(409);
      expect(res.body).toEqual({ error: 'No se puede pasar de entregado a recibido' });
    });

    it('responde 409 si se pide el mismo estado', async () => {
      const res = await request(app).patch('/pedidos/1/estado').set(comoCooperativa1).send({ estado: 'recibido' });

      expect(res.status).toBe(409);
    });

    it('no devuelve stock dos veces si se intenta cancelar un pedido ya cancelado', async () => {
      await request(app).patch('/pedidos/1/estado').set(comoCooperativa1).send({ estado: 'cancelado' });
      const res = await request(app).patch('/pedidos/1/estado').set(comoCooperativa1).send({ estado: 'cancelado' });

      expect(res.status).toBe(409);
      expect(await stockDe(db, 1)).toBe(3);
    });

    it('responde 400 si el estado no existe', async () => {
      const res = await request(app).patch('/pedidos/1/estado').set(comoCooperativa1).send({ estado: 'volando' });

      expect(res.status).toBe(400);
      expect(res.body).toEqual({ error: 'Estado inválido' });
    });

    it('responde 404 si el pedido no existe', async () => {
      const res = await request(app).patch('/pedidos/999/estado').set(comoCooperativa1).send({ estado: 'preparado' });

      expect(res.status).toBe(404);
    });
  });
  describe('Control de acceso (OWASP A01)', () => {
    // Pedido 1: de la cooperativa 1, con 2 ponchos (stock del poncho queda en 1).
    beforeEach(async () => {
      await request(app).post('/pedidos').set(comoComprador).send(pedidoDe([{ productoId: 1, cantidad: 2 }]));
    });

    it('GET sin identificarse responde 401 y no muestra los datos del comprador', async () => {
      const res = await request(app).get('/pedidos/1');

      expect(res.status).toBe(401);
      expect(res.body).toEqual({ error: 'Falta identificarse' });
    });

    it('PATCH sin identificarse responde 401 y no cambia el pedido', async () => {
      const res = await request(app).patch('/pedidos/1/estado').send({ estado: 'cancelado' });

      expect(res.status).toBe(401);
      expect(await stockDe(db, 1)).toBe(1);
    });

    it('con un token que no existe responde 401', async () => {
      const res = await request(app).get('/pedidos/1').set('Authorization', 'Bearer token-inventado');

      expect(res.status).toBe(401);
      expect(res.body).toEqual({ error: 'Credenciales inválidas' });
    });

    it('la cooperativa 2 no puede ver un pedido de la cooperativa 1: 404, como si no existiera', async () => {
      const res = await request(app).get('/pedidos/1').set('Authorization', `Bearer ${TOKEN_COOPERATIVA_2}`);

      expect(res.status).toBe(404);
      expect(res.body).toEqual({ error: 'Pedido no encontrado' });
    });

    it('la cooperativa 2 no puede cancelar un pedido de la cooperativa 1', async () => {
      const res = await request(app)
        .patch('/pedidos/1/estado')
        .set('Authorization', `Bearer ${TOKEN_COOPERATIVA_2}`)
        .send({ estado: 'cancelado' });

      expect(res.status).toBe(404);
      expect(await stockDe(db, 1)).toBe(1);
      const dueño = await request(app).get('/pedidos/1').set('Authorization', `Bearer ${TOKEN_COOPERATIVA_1}`);
      expect(dueño.body.estado).toBe('recibido');
    });

    it('la cooperativa dueña sí puede ver y cambiar su pedido', async () => {
      const ver = await request(app).get('/pedidos/1').set('Authorization', `Bearer ${TOKEN_COOPERATIVA_1}`);
      const cambiar = await request(app)
        .patch('/pedidos/1/estado')
        .set('Authorization', `Bearer ${TOKEN_COOPERATIVA_1}`)
        .send({ estado: 'preparado' });

      expect(ver.status).toBe(200);
      expect(cambiar.status).toBe(200);
      expect(cambiar.body.estado).toBe('preparado');
    });
  });
});
