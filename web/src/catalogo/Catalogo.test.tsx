// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react';
import { Provider } from 'react-redux';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { crearStore } from '../store';
import { Catalogo } from './Catalogo';

function respuestaJson(cuerpo: unknown, status = 200): Response {
  return new Response(JSON.stringify(cuerpo), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

function renderizarCatalogo(cooperativaId = 1) {
  return render(
    <Provider store={crearStore()}>
      <Catalogo cooperativaId={cooperativaId} />
    </Provider>,
  );
}

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe('Catalogo', () => {
  it('avisa que está cargando y después muestra una tarjeta por producto', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () =>
        respuestaJson([
          { id: 1, nombre: 'Poncho de llama', precio: 45000, stock: 3 },
          { id: 2, nombre: 'Gorro de alpaca', precio: 12500, stock: 0 },
        ]),
      ),
    );

    renderizarCatalogo();

    expect(screen.getByRole('status').textContent).toBe('Cargando productos…');
    expect(await screen.findByRole('heading', { name: 'Poncho de llama' })).toBeTruthy();
    expect(screen.getByRole('heading', { name: 'Gorro de alpaca' })).toBeTruthy();
    expect(screen.getAllByRole('listitem')).toHaveLength(2);
  });

  it('muestra un error accesible si la API falla', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => respuestaJson({ error: 'Error interno del servidor' }, 500)));

    renderizarCatalogo();

    expect((await screen.findByRole('alert')).textContent).toBe('No pudimos cargar el catálogo.');
  });

  it('avisa si la cooperativa no tiene productos', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => respuestaJson([])));

    renderizarCatalogo();

    expect(await screen.findByText('Esta cooperativa todavía no tiene productos.')).toBeTruthy();
  });

  it('si se filtra por técnica y no hay nada, lo dice con la técnica elegida', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => respuestaJson([])));

    render(
      <Provider store={crearStore()}>
        <Catalogo cooperativaId={1} tecnica="cerámica" />
      </Provider>,
    );

    expect(await screen.findByText('No hay productos de cerámica en esta cooperativa.')).toBeTruthy();
  });

  it('vuelve a pedir los productos cuando cambia la cooperativa', async () => {
    const fetchFalso = vi.fn(async (_url: string) => respuestaJson([]));
    vi.stubGlobal('fetch', fetchFalso);
    const store = crearStore();

    const { rerender } = render(
      <Provider store={store}>
        <Catalogo cooperativaId={1} />
      </Provider>,
    );
    await screen.findByText('Esta cooperativa todavía no tiene productos.');
    rerender(
      <Provider store={store}>
        <Catalogo cooperativaId={2} />
      </Provider>,
    );
    await screen.findByText('Esta cooperativa todavía no tiene productos.');

    const urls = fetchFalso.mock.calls.map(([url]) => url);
    expect(urls).toContain('/api/productos?cooperativaId=2&pagina=1');
  });
});
