import request from 'supertest';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { crearApp } from '../app.js';
import type { BaseDeDatos } from '../baseDeDatos.js';

interface Llamada {
  texto: string;
  valores: unknown[];
}

/** Base falsa: guarda cada consulta que recibe y devuelve las filas indicadas. */
function crearBaseFalsa(filas: Record<string, unknown>[] = []) {
  const llamadas: Llamada[] = [];
  const db: BaseDeDatos = {
    async query(texto, valores) {
      llamadas.push({ texto, valores });
      return { rows: filas };
    },
    transaccion: (trabajo) => trabajo(db),
  };
  return { db, llamadas };
}

afterEach(() => {
  vi.restoreAllMocks();
});

describe('GET /productos', () => {
  it('devuelve los productos de la cooperativa con el precio como número', async () => {
    // node-postgres devuelve NUMERIC como texto, por eso el precio llega como "45000.00".
    const { db } = crearBaseFalsa([
      { id: 1, nombre: 'Poncho de llama', precio: '45000.00', stock: 3 },
      { id: 2, nombre: 'Quinoa 1 kg', precio: '3200.50', stock: 0 },
    ]);

    const respuesta = await request(crearApp(db)).get('/productos?cooperativaId=7');

    expect(respuesta.status).toBe(200);
    expect(respuesta.body).toEqual([
      { id: 1, nombre: 'Poncho de llama', precio: 45000, stock: 3 },
      { id: 2, nombre: 'Quinoa 1 kg', precio: 3200.5, stock: 0 },
    ]);
  });

  it('pasa los valores como parámetros y trae solo las columnas del front', async () => {
    const { db, llamadas } = crearBaseFalsa();

    await request(crearApp(db)).get('/productos?cooperativaId=7');

    expect(llamadas).toHaveLength(1);
    const [llamada] = llamadas;
    expect(llamada?.texto).toMatch(/SELECT id, nombre, precio, stock\s+FROM productos/);
    expect(llamada?.texto).toMatch(/cooperativa_id = \$1/);
    expect(llamada?.texto).not.toContain('7');
    expect(llamada?.valores).toEqual([7, 20, 0]);
  });

  it('con ?tecnica=telar filtra por técnica, también como parámetro', async () => {
    const { db, llamadas } = crearBaseFalsa();

    const respuesta = await request(crearApp(db)).get('/productos?cooperativaId=7&tecnica=telar');

    expect(respuesta.status).toBe(200);
    expect(llamadas[0]?.texto).toMatch(/tecnica = \$4/);
    expect(llamadas[0]?.texto).not.toContain('telar');
    expect(llamadas[0]?.valores).toEqual([7, 20, 0, 'telar']);
  });

  it('responde 400 si la técnica no está en la lista, sin consultar la base', async () => {
    const { db, llamadas } = crearBaseFalsa();

    const respuesta = await request(crearApp(db)).get("/productos?cooperativaId=7&tecnica=' OR 1=1 --");

    expect(respuesta.status).toBe(400);
    expect(respuesta.body).toEqual({ error: 'tecnica inválida' });
    expect(llamadas).toHaveLength(0);
  });

  it('pagina de a 20: la página 3 salta los primeros 40', async () => {
    const { db, llamadas } = crearBaseFalsa();

    const respuesta = await request(crearApp(db)).get('/productos?cooperativaId=7&pagina=3');

    expect(respuesta.status).toBe(200);
    expect(llamadas[0]?.valores).toEqual([7, 20, 40]);
  });

  it('responde 200 con una lista vacía si la página no tiene productos', async () => {
    const { db } = crearBaseFalsa([]);

    const respuesta = await request(crearApp(db)).get('/productos?cooperativaId=7&pagina=99');

    expect(respuesta.status).toBe(200);
    expect(respuesta.body).toEqual([]);
  });

  it('responde 400 si falta cooperativaId, sin consultar la base', async () => {
    const { db, llamadas } = crearBaseFalsa();

    const respuesta = await request(crearApp(db)).get('/productos');

    expect(respuesta.status).toBe(400);
    expect(respuesta.body).toEqual({ error: 'cooperativaId es obligatorio' });
    expect(llamadas).toHaveLength(0);
  });

  it.each([
    ['abc', 'texto'],
    ['0', 'cero'],
    ['-3', 'negativo'],
    ['1.5', 'decimal'],
    ['1 OR 1=1', 'intento de inyección'],
    ['99999999999', 'más grande que un INTEGER de PostgreSQL'],
  ])('responde 400 si cooperativaId es %s (%s)', async (valor) => {
    const { db, llamadas } = crearBaseFalsa();

    const respuesta = await request(crearApp(db))
      .get('/productos')
      .query({ cooperativaId: valor });

    expect(respuesta.status).toBe(400);
    expect(respuesta.body).toEqual({ error: 'cooperativaId inválido' });
    expect(llamadas).toHaveLength(0);
  });

  it('responde 400 si cooperativaId viene repetido', async () => {
    const { db } = crearBaseFalsa();

    const respuesta = await request(crearApp(db)).get('/productos?cooperativaId=1&cooperativaId=2');

    expect(respuesta.status).toBe(400);
    expect(respuesta.body).toEqual({ error: 'cooperativaId inválido' });
  });

  it.each(['0', '-1', '2.5', 'dos'])('responde 400 si pagina es %s', async (pagina) => {
    const { db, llamadas } = crearBaseFalsa();

    const respuesta = await request(crearApp(db))
      .get('/productos')
      .query({ cooperativaId: '7', pagina });

    expect(respuesta.status).toBe(400);
    expect(respuesta.body).toEqual({ error: 'pagina inválida' });
    expect(llamadas).toHaveLength(0);
  });

  it('responde 500 con un mensaje genérico si falla la base, sin exponer el error interno', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const db: BaseDeDatos = {
      async query() {
        throw new Error('relation "productos" does not exist');
      },
      transaccion: (trabajo) => trabajo(db),
    };

    const respuesta = await request(crearApp(db)).get('/productos?cooperativaId=7');

    expect(respuesta.status).toBe(500);
    expect(respuesta.body).toEqual({ error: 'Error interno del servidor' });
    expect(JSON.stringify(respuesta.body)).not.toContain('relation');
  });
});
