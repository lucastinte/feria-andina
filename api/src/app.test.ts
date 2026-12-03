import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { crearApp } from './app.js';
import type { BaseDeDatos } from './baseDeDatos.js';

const sinBase: BaseDeDatos = {
  async query() {
    throw new Error('Este test no debería consultar la base');
  },
  transaccion: () => Promise.reject(new Error('Este test no debería abrir transacciones')),
};

describe('app', () => {
  it('GET /health responde 200 y { ok: true }', async () => {
    const res = await request(crearApp(sinBase)).get('/health');

    expect(res.status).toBe(200);
    expect(res.body).toEqual({ ok: true });
  });
});

describe('manejo de errores y cabeceras (OWASP A02 y A10)', () => {
  it('un JSON mal formado responde 400, no 500', async () => {
    const res = await request(crearApp(sinBase))
      .post('/pedidos')
      .set('Content-Type', 'application/json')
      .send('{"cooperativaId": 1,');

    expect(res.status).toBe(400);
    expect(res.body).toEqual({ error: 'El cuerpo no es un JSON válido' });
  });

  it('no anuncia qué servidor usamos (sin X-Powered-By)', async () => {
    const res = await request(crearApp(sinBase)).get('/health');

    expect(res.headers['x-powered-by']).toBeUndefined();
  });
});

describe('rutas inexistentes', () => {
  it('responden 404 en JSON, como el resto de la API', async () => {
    const res = await request(crearApp(sinBase)).get('/no-existe');

    expect(res.status).toBe(404);
    expect(res.body).toEqual({ error: 'Ruta no encontrada' });
  });
});
