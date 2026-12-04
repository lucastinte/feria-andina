// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { Provider } from 'react-redux';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { crearStore } from '../store';
import { Ingreso } from './Ingreso';

function respuesta(cuerpo: unknown, status = 200): Response {
  return new Response(JSON.stringify(cuerpo), { status, headers: { 'Content-Type': 'application/json' } });
}

function renderizar() {
  const store = crearStore();
  const onListo = vi.fn();
  render(
    <Provider store={store}>
      <Ingreso onListo={onListo} onCancelar={vi.fn()} />
    </Provider>,
  );
  return { store, onListo };
}

function completar(email: string, clave: string) {
  fireEvent.change(screen.getByLabelText('Email'), { target: { value: email } });
  fireEvent.change(screen.getByLabelText('Clave'), { target: { value: clave } });
  fireEvent.click(screen.getByRole('button', { name: 'Ingresar' }));
}

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe('Ingreso', () => {
  it('con email y clave correctos guarda la sesión con su rol y cierra la pantalla', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => respuesta({ token: 'tok', usuario: { id: 1, nombre: 'Rosa Vilte', rol: 'cooperativa', cooperativaId: 1 } })),
    );
    const { store, onListo } = renderizar();

    completar('rosa@manosdelaquebrada.test', 'feria2026');

    await waitFor(() => expect(onListo).toHaveBeenCalled());
    expect(store.getState().sesion).toMatchObject({ token: 'tok', usuario: { rol: 'cooperativa' } });
  });

  it('con datos incorrectos muestra el mensaje de la API y no entra', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => respuesta({ error: 'Email o clave incorrectos' }, 401)));
    const { store, onListo } = renderizar();

    completar('rosa@manosdelaquebrada.test', 'otra');

    expect((await screen.findByRole('alert')).textContent).toBe('Email o clave incorrectos');
    expect(onListo).not.toHaveBeenCalled();
    expect(store.getState().sesion.token).toBeNull();
  });

  it('un comprador nuevo puede pasar al formulario de registro', () => {
    renderizar();
    fireEvent.click(screen.getByRole('button', { name: '¿Sos comprador y no tenés cuenta? Creala' }));
    expect(screen.getByRole('heading', { name: 'Crear cuenta de comprador' })).toBeTruthy();
    expect(screen.getByLabelText('Teléfono (solo números)')).toBeTruthy();
  });
});
