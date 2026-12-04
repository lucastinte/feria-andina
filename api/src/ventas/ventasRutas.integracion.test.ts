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
} from '../pruebas/baseDePrueba.js';

const comoCooperativa1 = { Authorization: `Bearer ${TOKEN_COOPERATIVA_1}` };

describe.skipIf(!URL_BASE_PRUEBA)('Panel de ventas, cooperativas y listado de pedidos (integración)', () => {
  let db: BaseDeDatosConPool;
  let app: ReturnType<typeof crearApp>;

  /** Inserta un pedido con fecha fija (en UTC) directamente, para probar el agrupado por mes. */
  async function pedidoEn(fechaUtc: string, items: [number, number, number][], estado = 'entregado', coop = 1) {
    const total = items.reduce((s, [, cantidad, precio]) => s + cantidad * precio, 0);
    const { rows } = await db.query(
      `INSERT INTO pedidos (cooperativa_id, comprador_id, comprador_nombre, comprador_telefono, estado, total, creado_en)
       VALUES ($1, 3, 'Ana', '3885551234', $2, $3, $4) RETURNING id`,
      [coop, estado, total, fechaUtc],
    );
    for (const [productoId, cantidad, precio] of items) {
      await db.query('INSERT INTO items_pedido VALUES ($1, $2, $3, $4)', [rows[0]?.id, productoId, cantidad, precio]);
    }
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

  it('agrupa por mes en hora de Jujuy: el 1/12 a las 23:30 UTC-3 del 30/11 es noviembre', async () => {
    await pedidoEn('2026-12-01T02:30:00Z', [[1, 1, 45000]]); // 30/11 23:30 en Jujuy
    await pedidoEn('2026-12-01T03:30:00Z', [[2, 2, 12500]]); // 1/12 00:30 en Jujuy

    const res = await request(app).get('/ventas').set(comoCooperativa1);

    expect(res.status).toBe(200);
    expect(res.body.porMes).toEqual([
      { mes: '2026-11', pedidos: 1, total: 45000 },
      { mes: '2026-12', pedidos: 1, total: 25000 },
    ]);
  });

  it('suma por producto, de mayor a menor, sin contar cancelados ni pedidos de otra cooperativa', async () => {
    await pedidoEn('2026-11-10T15:00:00Z', [[1, 2, 45000], [2, 1, 12500]]);
    await pedidoEn('2026-11-12T15:00:00Z', [[2, 3, 12500]]);
    await pedidoEn('2026-11-13T15:00:00Z', [[1, 5, 45000]], 'cancelado');
    await pedidoEn('2026-11-14T15:00:00Z', [[4, 9, 3200]], 'entregado', 2);

    const res = await request(app).get('/ventas').set(comoCooperativa1);

    expect(res.body.porProducto).toEqual([
      { productoId: 1, nombre: 'Poncho de llama', unidades: 2, total: 90000 },
      { productoId: 2, nombre: 'Gorro de alpaca', unidades: 4, total: 50000 },
    ]);
    expect(res.body.porMes).toEqual([{ mes: '2026-11', pedidos: 2, total: 140000 }]);
  });

  it('sin ventas devuelve listas vacías', async () => {
    const res = await request(app).get('/ventas').set(comoCooperativa2);
    expect(res.body).toEqual({ porProducto: [], porMes: [] });
  });

  it('GET /cooperativas es público y devuelve id, nombre y localidad', async () => {
    const res = await request(app).get('/cooperativas');
    expect(res.status).toBe(200);
    expect(res.body).toEqual([
      { id: 2, nombre: 'Quinoa del Altiplano', localidad: 'Cieneguillas' },
      { id: 1, nombre: 'Tejedoras de la Puna', localidad: 'Abra Pampa' },
    ]);
  });

  it('GET /pedidos lista solo los de la cooperativa, los más nuevos primero, y filtra por estado', async () => {
    await pedidoEn('2026-11-10T15:00:00Z', [[1, 1, 45000]], 'recibido');
    await pedidoEn('2026-11-11T15:00:00Z', [[2, 1, 12500]], 'preparado');
    await pedidoEn('2026-11-12T15:00:00Z', [[4, 1, 3200]], 'recibido', 2);

    const todos = await request(app).get('/pedidos').set(comoCooperativa1);
    const recibidos = await request(app).get('/pedidos?estado=recibido').set(comoCooperativa1);
    const invalido = await request(app).get('/pedidos?estado=volando').set(comoCooperativa1);

    expect(todos.body.map((p: { id: number }) => p.id)).toEqual([2, 1]);
    expect(todos.body[0].items).toEqual([{ productoId: 2, nombre: 'Gorro de alpaca', cantidad: 1, precioUnitario: 12500 }]);
    expect(recibidos.body.map((p: { id: number }) => p.id)).toEqual([1]);
    expect(invalido.status).toBe(400);
  });

  it('un comprador no puede listar pedidos ni ver ventas', async () => {
    expect((await request(app).get('/pedidos').set(comoComprador)).status).toBe(403);
    expect((await request(app).get('/ventas').set(comoComprador)).status).toBe(403);
  });
});
