import { afterEach, describe, expect, it, vi } from 'vitest';
import { crearStore } from '../store';
import type { Producto } from '../types';
import { agregarAlCarrito, cambiarCantidad, confirmarPedido, totalCarrito } from './carritoSlice';

const poncho: Producto = { id: 1, nombre: 'Poncho de llama', precio: 45000, stock: 3 };
const medias: Producto = { id: 3, nombre: 'Medias de llama', precio: 6800.5, stock: 12 };
const quinoa: Producto = { id: 6, nombre: 'Quinoa 1 kg', precio: 3200, stock: 40 };

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('carrito', () => {
  it('suma unidades sin pasar el stock (límite: stock 3 → máximo 3)', () => {
    const store = crearStore();
    for (let i = 0; i < 5; i++) store.dispatch(agregarAlCarrito({ cooperativaId: 1, producto: poncho }));
    expect(store.getState().carrito.items).toEqual([{ producto: poncho, cantidad: 3 }]);
  });

  it('no agrega un producto sin stock', () => {
    const store = crearStore();
    store.dispatch(agregarAlCarrito({ cooperativaId: 1, producto: { ...poncho, stock: 0 } }));
    expect(store.getState().carrito.items).toEqual([]);
  });

  it('un pedido es de una sola cooperativa: agregar de otra empieza el carrito de nuevo', () => {
    const store = crearStore();
    store.dispatch(agregarAlCarrito({ cooperativaId: 1, producto: poncho }));
    store.dispatch(agregarAlCarrito({ cooperativaId: 2, producto: quinoa }));
    expect(store.getState().carrito).toMatchObject({ cooperativaId: 2, items: [{ producto: quinoa, cantidad: 1 }] });
  });

  it.each([
    [0, []],
    [2, [{ producto: poncho, cantidad: 2 }]],
    [99, [{ producto: poncho, cantidad: 3 }]],
  ])('cambiar la cantidad a %s la deja entre 1 y el stock (0 lo saca)', (cantidad, esperado) => {
    const store = crearStore();
    store.dispatch(agregarAlCarrito({ cooperativaId: 1, producto: poncho }));
    store.dispatch(cambiarCantidad({ productoId: 1, cantidad }));
    expect(store.getState().carrito.items).toEqual(esperado);
  });

  it('el total redondea solo al final', () => {
    expect(totalCarrito([{ producto: medias, cantidad: 3 }, { producto: poncho, cantidad: 1 }])).toBe(65401.5);
    expect(totalCarrito([{ producto: { ...medias, precio: 1.005 }, cantidad: 1 }])).toBe(1.01);
  });

  it('confirmar manda POST /api/pedidos con el token del comprador y vacía el carrito', async () => {
    const pedido = { id: 8, total: 90000 };
    const fetchFalso = vi.fn(async (_url: string, _init?: RequestInit) =>
      new Response(JSON.stringify(pedido), { status: 201, headers: { 'Content-Type': 'application/json' } }),
    );
    vi.stubGlobal('fetch', fetchFalso);
    const store = crearStore();
    store.dispatch({ type: 'sesion/ingresar/fulfilled', payload: { token: 'tok', usuario: { id: 3, nombre: 'Ana', rol: 'comprador', cooperativaId: null } } });
    store.dispatch(agregarAlCarrito({ cooperativaId: 1, producto: poncho }));
    store.dispatch(agregarAlCarrito({ cooperativaId: 1, producto: poncho }));

    await store.dispatch(confirmarPedido({ nombre: 'Ana', telefono: '3885551234' }));

    const [url, init] = fetchFalso.mock.calls[0] ?? [];
    expect(url).toBe('/api/pedidos');
    expect(init?.headers).toMatchObject({ Authorization: 'Bearer tok' });
    expect(JSON.parse(String(init?.body))).toEqual({
      cooperativaId: 1,
      comprador: { nombre: 'Ana', telefono: '3885551234' },
      items: [{ productoId: 1, cantidad: 2 }],
    });
    expect(store.getState().carrito).toMatchObject({ items: [], estado: 'confirmado', ultimoPedido: pedido });
  });

  it('si la API rechaza (por ejemplo, sin stock), muestra su mensaje y conserva el carrito', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => new Response(JSON.stringify({ error: 'Stock insuficiente' }), { status: 409 })));
    const store = crearStore();
    store.dispatch(agregarAlCarrito({ cooperativaId: 1, producto: poncho }));

    await store.dispatch(confirmarPedido({ nombre: 'Ana', telefono: '3885551234' }));

    expect(store.getState().carrito).toMatchObject({ estado: 'error', error: 'Stock insuficiente' });
    expect(store.getState().carrito.items).toHaveLength(1);
  });
});
