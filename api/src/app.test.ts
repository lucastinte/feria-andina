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
