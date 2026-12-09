import request from 'supertest';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { crearApp } from '../app.js';
import type { BaseDeDatosConPool } from '../baseDeDatos.js';
import {
  CLAVE_DE_PRUEBA,
  URL_BASE_PRUEBA,
  cargarDatosDePrueba,
  comoComprador,
  comoCooperativa2,
  conectarBaseDePrueba,
} from '../pruebas/baseDePrueba.js';

describe.skipIf(!URL_BASE_PRUEBA)('Login con dos roles (RF1, integración)', () => {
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

  it('la cooperativa entra y recibe su rol y su cooperativa', async () => {
    const res = await request(app).post('/auth/login').send({ email: 'Rosa@Coop1.test', clave: CLAVE_DE_PRUEBA });

    expect(res.status).toBe(200);
    expect(res.body.usuario).toEqual({ id: 1, nombre: 'Rosa Vilte', rol: 'cooperativa', cooperativaId: 1 });
    expect(res.body.token).toMatch(/^[\w-]{40,}$/);
    const ventas = await request(app).get('/ventas').set('Authorization', `Bearer ${res.body.token}`);
    expect(ventas.status).toBe(200);
  });

  it('el comprador entra con rol comprador', async () => {
    const res = await request(app).post('/auth/login').send({ email: 'ana@comprador.test', clave: CLAVE_DE_PRUEBA });

    expect(res.status).toBe(200);
    expect(res.body.usuario).toMatchObject({ rol: 'comprador', cooperativaId: null });
  });

  it('clave incorrecta y email inexistente responden el mismo 401', async () => {
    const clave = await request(app).post('/auth/login').send({ email: 'rosa@coop1.test', clave: 'otra-clave' });
    const email = await request(app).post('/auth/login').send({ email: 'nadie@x.test', clave: CLAVE_DE_PRUEBA });

    expect(clave.status).toBe(401);
    expect(email.status).toBe(401);
    expect(clave.body).toEqual(email.body);
  });

  it('responde 400 si falta la clave', async () => {
    const res = await request(app).post('/auth/login').send({ email: 'rosa@coop1.test' });
    expect(res.status).toBe(400);
  });

  it('las claves se guardan hasheadas, nunca en texto', async () => {
    const { rows } = await db.query('SELECT clave_hash FROM usuarios WHERE id = 1', []);
    expect(String(rows[0]?.clave_hash)).toMatch(/^scrypt\$[0-9a-f]{32}\$[0-9a-f]{128}$/);
    expect(String(rows[0]?.clave_hash)).not.toContain(CLAVE_DE_PRUEBA);
  });

  it('un comprador nuevo se registra y queda con sesión', async () => {
    const res = await request(app)
      .post('/auth/registro')
      .send({ nombre: 'Luis Cruz', email: 'luis@comprador.test', telefono: '3885559999', clave: 'clave-larga-1' });

    expect(res.status).toBe(201);
    expect(res.body.usuario).toMatchObject({ nombre: 'Luis Cruz', rol: 'comprador' });
  });

  it.each([
    ['+54 9 388 555-1234', '5493885551234'],
    ['388 555 1234', '3885551234'],
  ])('el registro acepta el teléfono %s y lo guarda como %s (issue #14)', async (telefono, guardado) => {
    const res = await request(app)
      .post('/auth/registro')
      .send({ nombre: 'Luis Cruz', email: 'luis@comprador.test', telefono, clave: 'clave-larga-1' });

    expect(res.status).toBe(201);
    const { rows } = await db.query('SELECT telefono FROM usuarios WHERE email = $1', ['luis@comprador.test']);
    expect(rows[0]?.telefono).toBe(guardado);
  });

  it('el registro sigue rechazando un teléfono con letras', async () => {
    const res = await request(app)
      .post('/auth/registro')
      .send({ nombre: 'Luis Cruz', email: 'luis@comprador.test', telefono: 'abc12345678', clave: 'clave-larga-1' });

    expect(res.status).toBe(400);
    expect(res.body).toEqual({ error: 'Teléfono inválido' });
  });

  it.each([
    ['email repetido', { nombre: 'Ana', email: 'ana@comprador.test', telefono: '3885551234', clave: 'clave-larga-1' }, 409],
    ['clave de 7 caracteres', { nombre: 'Ana', email: 'nueva@x.test', telefono: '3885551234', clave: '1234567' }, 400],
    ['email sin arroba', { nombre: 'Ana', email: 'ana.x.test', telefono: '3885551234', clave: 'clave-larga-1' }, 400],
  ])('el registro rechaza %s', async (_caso, body, status) => {
    const res = await request(app).post('/auth/registro').send(body);
    expect(res.status).toBe(status);
  });

  it('después del logout el token deja de servir', async () => {
    const login = await request(app).post('/auth/login').send({ email: 'ana@comprador.test', clave: CLAVE_DE_PRUEBA });
    const auth = { Authorization: `Bearer ${login.body.token}` };

    expect((await request(app).post('/auth/logout').set(auth)).status).toBe(204);
    const pedido = await request(app)
      .post('/pedidos')
      .set(auth)
      .send({ cooperativaId: 1, comprador: { nombre: 'Ana', telefono: '3885551234' }, items: [{ productoId: 1, cantidad: 1 }] });
    expect(pedido.status).toBe(401);
  });

  it('una sesión vencida no sirve', async () => {
    await db.query("UPDATE sesiones SET expira_en = now() - interval '1 minute'", []);
    const res = await request(app).get('/ventas').set(comoCooperativa2);
    expect(res.status).toBe(401);
  });

  it('cada rol solo entra a lo suyo: un comprador no ve ventas y una cooperativa no compra', async () => {
    const ventas = await request(app).get('/ventas').set(comoComprador);
    const pedido = await request(app)
      .post('/pedidos')
      .set(comoCooperativa2)
      .send({ cooperativaId: 2, comprador: { nombre: 'Juan', telefono: '3885550002' }, items: [{ productoId: 4, cantidad: 1 }] });

    expect(ventas.status).toBe(403);
    expect(ventas.body).toEqual({ error: 'Solo para cooperativas' });
    expect(pedido.status).toBe(403);
  });
});
