import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { pedirApi } from '../api/cliente';
import type { Cooperativa, Producto } from '../types';
import { esProducto } from './esProducto';
import type { Tecnica } from './tecnicas';

export const MENSAJE_ERROR_CATALOGO = 'No pudimos cargar el catálogo.';

export interface PedidoDeProductos {
  cooperativaId: number;
  pagina?: number;
  /** Si viene, solo los productos de esa técnica. */
  tecnica?: Tecnica;
}

export interface EstadoCatalogo {
  productos: Producto[];
  estado: 'inicial' | 'cargando' | 'listo' | 'error';
  error: string | null;
  /** Id del pedido en curso: si llega una respuesta de un pedido viejo, se ignora. */
  pedidoActual: string | null;
  /** Cooperativas para elegir a cuál comprarle. */
  cooperativas: Cooperativa[];
}

const estadoInicial: EstadoCatalogo = {
  productos: [],
  estado: 'inicial',
  error: null,
  pedidoActual: null,
  cooperativas: [],
};

/** Pide a la API los productos de una cooperativa (GET /api/productos). */
export const cargarProductos = createAsyncThunk<
  Producto[],
  PedidoDeProductos,
  { rejectValue: string }
>('catalogo/cargarProductos', async ({ cooperativaId, pagina = 1, tecnica }, { rejectWithValue, signal }) => {
  const params = new URLSearchParams({
    cooperativaId: String(cooperativaId),
    pagina: String(pagina),
  });
  if (tecnica) params.set('tecnica', tecnica);
  const respuesta = await fetch(`/api/productos?${params.toString()}`, { signal });
  if (!respuesta.ok) return rejectWithValue(MENSAJE_ERROR_CATALOGO);

  const datos: unknown = await respuesta.json();
  if (!Array.isArray(datos) || !datos.every(esProducto)) {
    return rejectWithValue(MENSAJE_ERROR_CATALOGO);
  }
  return datos;
});

/** Una respuesta solo cuenta si es del último pedido: así un pedido viejo no pisa al nuevo. */
function esDelPedidoActual(state: EstadoCatalogo, requestId: string): boolean {
  return state.pedidoActual === requestId;
}

/** GET /api/cooperativas (público). */
export const cargarCooperativas = createAsyncThunk<Cooperativa[], void>(
  'catalogo/cargarCooperativas',
  async (_, { signal }) => (await pedirApi('/cooperativas', { signal })) as Cooperativa[],
);

const catalogoSlice = createSlice({
  name: 'catalogo',
  initialState: estadoInicial,
  reducers: {},
  extraReducers: (builder) => {
    // Las "mutaciones" de acá son seguras: Redux Toolkit (Immer) arma un estado nuevo.
    builder
      .addCase(cargarCooperativas.fulfilled, (state, action) => {
        state.cooperativas = action.payload;
      })
      .addCase(cargarProductos.pending, (state, action) => {
        state.estado = 'cargando';
        state.error = null;
        state.pedidoActual = action.meta.requestId;
      })
      .addCase(cargarProductos.fulfilled, (state, action) => {
        if (!esDelPedidoActual(state, action.meta.requestId)) return;
        state.estado = 'listo';
        state.productos = action.payload;
        state.pedidoActual = null;
      })
      .addCase(cargarProductos.rejected, (state, action) => {
        if (!esDelPedidoActual(state, action.meta.requestId)) return;
        state.estado = 'error';
        state.error = action.payload ?? MENSAJE_ERROR_CATALOGO;
        state.pedidoActual = null;
      });
  },
});

export const catalogoReducer = catalogoSlice.reducer;
