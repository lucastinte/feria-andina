// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import type { Producto } from '../types';
import { TarjetaProducto } from './TarjetaProducto';

const base: Producto = { id: 1, nombre: 'Poncho de llama', precio: 45000, stock: 3 };

afterEach(cleanup);

describe('TarjetaProducto', () => {
  it('muestra el nombre como encabezado', () => {
    render(<TarjetaProducto producto={base} />);
    expect(screen.getByRole('heading', { name: 'Poncho de llama' })).toBeTruthy();
  });

  it('muestra el precio en pesos argentinos', () => {
    render(<TarjetaProducto producto={{ ...base, precio: 6800.5 }} />);
    expect(screen.getByText(/\$\s*6\.800,50/)).toBeTruthy();
  });

  it('muestra el stock disponible', () => {
    render(<TarjetaProducto producto={base} />);
    expect(screen.getByText('Stock: 3')).toBeTruthy();
    expect(screen.queryByText('Sin stock')).toBeNull();
  });

  it('sin stock, muestra «Sin stock» y no muestra precio ni cantidad', () => {
    render(<TarjetaProducto producto={{ ...base, stock: 0 }} />);
    expect(screen.getByText('Sin stock')).toBeTruthy();
    expect(screen.queryByText(/\$/)).toBeNull();
    expect(screen.queryByText(/Stock:/)).toBeNull();
  });
});
