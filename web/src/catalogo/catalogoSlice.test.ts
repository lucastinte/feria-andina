import { afterEach, describe, expect, it, vi } from 'vitest';
import { crearStore } from '../store';
import { cargarProductos, MENSAJE_ERROR_CATALOGO } from './catalogoSlice';

const poncho = { id: 1, nombre: 'Poncho de llama', precio: 45000, stock: 3 };

function respuestaJson(cuerpo: unknown, status = 200): Response {
  return new Response(JSON.stringify(cuerpo), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('slice catalogo', () => {
  it('arranca en estado inicial, sin productos', () => {
    const store = crearStore();
    expect(store.getState().catalogo).toMatchObject({ estado: 'inicial', productos: [], error: null });
  });

  it('pasa a "cargando" mientras espera la respuesta', () => {
    vi.stubGlobal('fetch', vi.fn(() => new Promise<Response>(() => {})));
    const store = crearStore();

    void store.dispatch(cargarProductos({ cooperativaId: 1 }));

    expect(store.getState().catalogo.estado).toBe('cargando');
  });

  it('guarda los productos y pasa a "listo" si la API responde bien', async () => {
    const fetchFalso = vi.fn(async (_url: string) => respuestaJson([poncho]));
    vi.stubGlobal('fetch', fetchFalso);
    const store = crearStore();

    await store.dispatch(cargarProductos({ cooperativaId: 1, pagina: 2 }));

    expect(store.getState().catalogo).toMatchObject({ estado: 'listo', productos: [poncho] });
    expect(fetchFalso.mock.calls[0]?.[0]).toBe('/api/productos?cooperativaId=1&pagina=2');
  });

  it('si se elige una técnica, la pide a la API', async () => {
    const fetchFalso = vi.fn(async (_url: string) => respuestaJson([poncho]));
    vi.stubGlobal('fetch', fetchFalso);
    const store = crearStore();

    await store.dispatch(cargarProductos({ cooperativaId: 1, tecnica: 'tejido a mano' }));

    expect(fetchFalso.mock.calls[0]?.[0]).toBe('/api/productos?cooperativaId=1&pagina=1&tecnica=tejido+a+mano');
  });

  it('pasa a "error" con un mensaje si la API responde 400 o 500', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => respuestaJson({ error: 'cooperativaId inválido' }, 400)));
    const store = crearStore();

    await store.dispatch(cargarProductos({ cooperativaId: 1 }));

    expect(store.getState().catalogo).toMatchObject({ estado: 'error', error: MENSAJE_ERROR_CATALOGO });
  });

  it('pasa a "error" si la respuesta no tiene la forma de Producto[]', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => respuestaJson([{ id: '1', titulo: 'x' }])));
    const store = crearStore();

    await store.dispatch(cargarProductos({ cooperativaId: 1 }));

    expect(store.getState().catalogo.estado).toBe('error');
  });

  it('ignora la respuesta de un pedido viejo si ya se pidió otra cooperativa', async () => {
    const respuestas: ((r: Response) => void)[] = [];
    vi.stubGlobal(
      'fetch',
      vi.fn(() => new Promise<Response>((resolver) => respuestas.push(resolver))),
    );
    const store = crearStore();

    const viejo = store.dispatch(cargarProductos({ cooperativaId: 1 }));
    const nuevo = store.dispatch(cargarProductos({ cooperativaId: 2 }));
    respuestas[1]?.(respuestaJson([{ ...poncho, id: 2, nombre: 'Quinoa' }]));
    await nuevo;
    respuestas[0]?.(respuestaJson([poncho]));
    await viejo;

    expect(store.getState().catalogo.productos).toEqual([{ ...poncho, id: 2, nombre: 'Quinoa' }]);
  });
});
