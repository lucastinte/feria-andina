import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { aFallo, type FalloApi, pedirApi } from '../api/cliente';
import type { EstadoSesion } from '../sesion/sesionSlice';
import type { Estado, Pedido, Producto, Ventas } from '../types';

export interface EstadoPanel {
  productos: Producto[];
  pedidos: Pedido[];
  ventas: Ventas | null;
  cargando: boolean;
  error: string | null;
}

const estadoInicial: EstadoPanel = { productos: [], pedidos: [], ventas: null, cargando: false, error: null };

type Config = { state: { sesion: EstadoSesion }; rejectValue: FalloApi };

/** Arma un thunk que llama a la API con el token de la sesión y guarda el error como FalloApi. */
function conSesion<Resultado, Argumento>(
  nombre: string,
  trabajo: (argumento: Argumento, token: string | null) => Promise<Resultado>,
) {
  return createAsyncThunk<Resultado, Argumento, Config>(`panel/${nombre}`, async (argumento, { getState, rejectWithValue }) => {
    try {
      return await trabajo(argumento, getState().sesion.token);
    } catch (error) {
      return rejectWithValue(aFallo(error));
    }
  });
}

const POR_PAGINA = 20;
const PAGINAS_MAXIMAS = 25;

/** Todos los productos activos de la cooperativa (recorre las páginas de a 20). */
export const cargarMisProductos = conSesion<Producto[], number>('cargarMisProductos', async (cooperativaId) => {
  const todos: Producto[] = [];
  for (let pagina = 1; pagina <= PAGINAS_MAXIMAS; pagina++) {
    const lote = (await pedirApi(`/productos?cooperativaId=${cooperativaId}&pagina=${pagina}`)) as Producto[];
    todos.push(...lote);
    if (lote.length < POR_PAGINA) break;
  }
  return todos;
});

export const crearProducto = conSesion<Producto, Omit<Producto, 'id'>>(
  'crearProducto',
  async (datos, token) => (await pedirApi('/productos', { metodo: 'POST', body: datos, token })) as Producto,
);

export const modificarProducto = conSesion<Producto, { id: number; cambios: Partial<Omit<Producto, 'id'>> }>(
  'modificarProducto',
  async ({ id, cambios }, token) =>
    (await pedirApi(`/productos/${id}`, { metodo: 'PATCH', body: cambios, token })) as Producto,
);

export const borrarProducto = conSesion<number, number>('borrarProducto', async (id, token) => {
  await pedirApi(`/productos/${id}`, { metodo: 'DELETE', token });
  return id;
});

export const cargarPedidos = conSesion<Pedido[], void>(
  'cargarPedidos',
  async (_, token) => (await pedirApi('/pedidos', { token })) as Pedido[],
);

export const cambiarEstado = conSesion<Pedido, { id: number; estado: Estado }>(
  'cambiarEstado',
  async ({ id, estado }, token) =>
    (await pedirApi(`/pedidos/${id}/estado`, { metodo: 'PATCH', body: { estado }, token })) as Pedido,
);

export const cargarVentas = conSesion<Ventas, void>(
  'cargarVentas',
  async (_, token) => (await pedirApi('/ventas', { token })) as Ventas,
);

const todos = [cargarMisProductos, crearProducto, modificarProducto, borrarProducto, cargarPedidos, cambiarEstado, cargarVentas];

const panelSlice = createSlice({
  name: 'panel',
  initialState: estadoInicial,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(cargarMisProductos.fulfilled, (state, action) => {
        state.productos = action.payload;
      })
      .addCase(crearProducto.fulfilled, (state, action) => {
        state.productos.push(action.payload);
        state.productos.sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'));
      })
      .addCase(modificarProducto.fulfilled, (state, action) => {
        state.productos = state.productos.map((p) => (p.id === action.payload.id ? action.payload : p));
      })
      .addCase(borrarProducto.fulfilled, (state, action) => {
        state.productos = state.productos.filter((p) => p.id !== action.payload);
      })
      .addCase(cargarPedidos.fulfilled, (state, action) => {
        state.pedidos = action.payload;
      })
      .addCase(cambiarEstado.fulfilled, (state, action) => {
        state.pedidos = state.pedidos.map((p) => (p.id === action.payload.id ? action.payload : p));
      })
      .addCase(cargarVentas.fulfilled, (state, action) => {
        state.ventas = action.payload;
      });
    for (const thunk of todos) {
      builder
        .addMatcher(thunk.pending.match, (state) => {
          state.cargando = true;
          state.error = null;
        })
        .addMatcher(thunk.fulfilled.match, (state) => {
          state.cargando = false;
        })
        .addMatcher(thunk.rejected.match, (state, action) => {
          state.cargando = false;
          state.error = action.payload?.mensaje ?? 'Algo salió mal';
        });
    }
  },
});

export const panelReducer = panelSlice.reducer;
