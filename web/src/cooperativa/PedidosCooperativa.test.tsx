// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { Provider } from 'react-redux';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { crearStore } from '../store';
import type { Pedido } from '../types';
import { PedidosCooperativa } from './PedidosCooperativa';

function pedido(id: number, estado: Pedido['estado']): Pedido {
  return {
    id,
    cooperativaId: 1,
    comprador: { nombre: 'Ana Quispe', telefono: '3885551234' },
    items: [{ productoId: 1, nombre: 'Poncho de llama', cantidad: 2, precioUnitario: 45000 }],
    estado,
    total: 90000,
    creadoEn: '2026-12-03T13:15:00.000Z',
    actualizadoEn: '2026-12-03T13:15:00.000Z',
  };
}

function respuesta(cuerpo: unknown): Response {
  return new Response(JSON.stringify(cuerpo), { status: 200, headers: { 'Content-Type': 'application/json' } });
}

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe('PedidosCooperativa', () => {
  it('muestra solo el paso que sigue de cada estado (RF4)', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => respuesta([pedido(3, 'recibido'), pedido(2, 'preparado'), pedido(1, 'entregado')])));
    render(
      <Provider store={crearStore()}>
        <PedidosCooperativa />
      </Provider>,
    );

    const recibido = await screen.findByRole('article', { name: 'Pedido 3' });
    const preparado = screen.getByRole('article', { name: 'Pedido 2' });
    const entregado = screen.getByRole('article', { name: 'Pedido 1' });

    expect(within(recibido).getByRole('button', { name: 'Marcar preparado' })).toBeTruthy();
    expect(within(recibido).queryByRole('button', { name: 'Marcar entregado' })).toBeNull();
    expect(within(preparado).getByRole('button', { name: 'Marcar entregado' })).toBeTruthy();
    expect(within(entregado).queryAllByRole('button')).toHaveLength(0);
    expect(within(recibido).getByText('2 × Poncho de llama · $ 90.000,00')).toBeTruthy();
  });

  it('al marcar preparado manda el PATCH y actualiza el estado en pantalla', async () => {
    const fetchFalso = vi.fn(async (url: string, _init?: RequestInit) =>
      url.endsWith('/estado') ? respuesta(pedido(3, 'preparado')) : respuesta([pedido(3, 'recibido')]),
    );
    vi.stubGlobal('fetch', fetchFalso);
    render(
      <Provider store={crearStore()}>
        <PedidosCooperativa />
      </Provider>,
    );

    fireEvent.click(await screen.findByRole('button', { name: 'Marcar preparado' }));

    await waitFor(() => expect(screen.getByRole('button', { name: 'Marcar entregado' })).toBeTruthy());
    const patch = fetchFalso.mock.calls.find(([url]) => url.endsWith('/estado'));
    expect(patch?.[0]).toBe('/api/pedidos/3/estado');
    expect(JSON.parse(String(patch?.[1]?.body))).toEqual({ estado: 'preparado' });
  });
});
