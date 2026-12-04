import request from 'supertest';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { crearApp } from '../app.js';
import type { BaseDeDatosConPool } from '../baseDeDatos.js';
import {
  TOKEN_COOPERATIVA_1,
  URL_BASE_PRUEBA,
  cargarDatosDePrueba,
  comoComprador,
  comoCooperativa2,
  conectarBaseDePrueba,
  stockDe,
} from '../pruebas/baseDePrueba.js';

const comoCooperativa1 = { Authorization: `Bearer ${TOKEN_COOPERATIVA_1}` };

describe.skipIf(!URL_BASE_PRUEBA)('ABM de productos (RF2, integración)', () => {
  let db: BaseDeDatosConPool;
  let app: ReturnType<typeof crearApp>;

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

  const catalogoDe = async (cooperativaId: number) =>
    (await request(app).get(`/productos?cooperativaId=${cooperativaId}`)).body as { id: number; nombre: string }[];

  it('alta: la cooperativa publica un producto y aparece en su catálogo', async () => {
    const res = await request(app)
      .post('/productos')
      .set(comoCooperativa1)
      .send({ nombre: '  Chalina de vicuña ', precio: 38000.5, stock: 2 });

    expect(res.status).toBe(201);
    expect(res.body).toEqual({ id: 5, nombre: 'Chalina de vicuña', precio: 38000.5, stock: 2 });
    expect((await catalogoDe(1)).map((p) => p.nombre)).toContain('Chalina de vicuña');
  });

  it.each([
    ['sin nombre', { precio: 100, stock: 1 }, 'El nombre es obligatorio'],
    ['precio negativo', { nombre: 'X', precio: -1, stock: 1 }, 'Precio inválido'],
    ['precio con 3 decimales', { nombre: 'X', precio: 10.005, stock: 1 }, 'Precio inválido'],
    ['precio como texto', { nombre: 'X', precio: '100', stock: 1 }, 'Precio inválido'],
    ['stock decimal', { nombre: 'X', precio: 100, stock: 1.5 }, 'Stock inválido'],
    ['stock negativo', { nombre: 'X', precio: 100, stock: -1 }, 'Stock inválido'],
  ])('alta: responde 400 con %s', async (_caso, body, mensaje) => {
    const res = await request(app).post('/productos').set(comoCooperativa1).send(body);
    expect(res.status).toBe(400);
    expect(res.body).toEqual({ error: mensaje });
  });

  it('alta: precio 0 y stock 0 son válidos (límites)', async () => {
    const res = await request(app).post('/productos').set(comoCooperativa1).send({ nombre: 'Muestra', precio: 0, stock: 0 });
    expect(res.status).toBe(201);
  });

  it('modificación parcial: cambia solo el stock', async () => {
    const res = await request(app).patch('/productos/1').set(comoCooperativa1).send({ stock: 10 });

    expect(res.status).toBe(200);
    expect(res.body).toEqual({ id: 1, nombre: 'Poncho de llama', precio: 45000, stock: 10 });
    expect(await stockDe(db, 1)).toBe(10);
  });

  it('modificación sin campos responde 400', async () => {
    const res = await request(app).patch('/productos/1').set(comoCooperativa1).send({});
    expect(res.status).toBe(400);
  });

  it('una cooperativa no puede tocar productos de otra: 404 y el producto queda igual', async () => {
    const editar = await request(app).patch('/productos/1').set(comoCooperativa2).send({ precio: 1 });
    const borrar = await request(app).delete('/productos/1').set(comoCooperativa2);

    expect(editar.status).toBe(404);
    expect(borrar.status).toBe(404);
    expect((await catalogoDe(1)).map((p) => p.id)).toContain(1);
  });

  it('baja: el producto deja de listarse y de poder pedirse, pero el pedido viejo lo conserva', async () => {
    const pedido = await request(app)
      .post('/pedidos')
      .set(comoComprador)
      .send({ cooperativaId: 1, comprador: { nombre: 'Ana', telefono: '3885551234' }, items: [{ productoId: 1, cantidad: 1 }] });
    expect(pedido.status).toBe(201);

    expect((await request(app).delete('/productos/1').set(comoCooperativa1)).status).toBe(204);
    expect((await catalogoDe(1)).map((p) => p.id)).not.toContain(1);

    const otro = await request(app)
      .post('/pedidos')
      .set(comoComprador)
      .send({ cooperativaId: 1, comprador: { nombre: 'Ana', telefono: '3885551234' }, items: [{ productoId: 1, cantidad: 1 }] });
    expect(otro.status).toBe(404);

    const viejo = await request(app).get(`/pedidos/${pedido.body.id}`).set(comoCooperativa1);
    expect(viejo.body.items[0]).toMatchObject({ productoId: 1, nombre: 'Poncho de llama' });
    expect((await request(app).delete('/productos/1').set(comoCooperativa1)).status).toBe(404);
  });

  it('sin identificarse no se puede crear, y un comprador tampoco', async () => {
    const anonimo = await request(app).post('/productos').send({ nombre: 'X', precio: 1, stock: 1 });
    const comprador = await request(app).post('/productos').set(comoComprador).send({ nombre: 'X', precio: 1, stock: 1 });

    expect(anonimo.status).toBe(401);
    expect(comprador.status).toBe(403);
  });
});
