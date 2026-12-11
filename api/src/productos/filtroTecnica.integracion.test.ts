import request from 'supertest';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { crearApp } from '../app.js';
import type { BaseDeDatosConPool } from '../baseDeDatos.js';
import { URL_BASE_PRUEBA, cargarDatosDePrueba, conectarBaseDePrueba } from '../pruebas/baseDePrueba.js';

// Historia: «Como compradora, quiero filtrar el catálogo por técnica, para encontrar rápido lo que busco».
describe.skipIf(!URL_BASE_PRUEBA)('Filtro del catálogo por técnica (integración)', () => {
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

  const nombres = (body: { nombre: string }[]) => body.map((p) => p.nombre);

  it('con «telar» devuelve solo los productos de telar', async () => {
    const res = await request(app).get('/productos?cooperativaId=1&tecnica=telar');

    expect(res.status).toBe(200);
    expect(nombres(res.body)).toEqual(['Poncho de llama']);
  });

  it('con «tejido a mano» devuelve los dos productos tejidos a mano', async () => {
    const res = await request(app).get('/productos?cooperativaId=1&tecnica=tejido%20a%20mano');

    expect(nombres(res.body)).toEqual(['Gorro de alpaca', 'Medias de llama']);
  });

  it('sin técnica devuelve todo el catálogo, como antes', async () => {
    const res = await request(app).get('/productos?cooperativaId=1');

    expect(nombres(res.body)).toEqual(['Gorro de alpaca', 'Medias de llama', 'Poncho de llama']);
  });

  it('una técnica sin productos devuelve una lista vacía', async () => {
    const res = await request(app).get('/productos?cooperativaId=1&tecnica=cer%C3%A1mica');

    expect(res.status).toBe(200);
    expect(res.body).toEqual([]);
  });

  it('una técnica que no está en la lista responde 400', async () => {
    const res = await request(app).get('/productos?cooperativaId=1&tecnica=plastico');

    expect(res.status).toBe(400);
    expect(res.body).toEqual({ error: 'tecnica inválida' });
  });
});
