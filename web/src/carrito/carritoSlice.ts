import { createAsyncThunk, createSlice, type PayloadAction } from '@reduxjs/toolkit';
import { aFallo, type FalloApi, pedirApi } from '../api/cliente';
import type { EstadoSesion } from '../sesion/sesionSlice';
import type { Pedido, Producto } from '../types';

export interface ItemCarrito {
  producto: Producto;
  cantidad: number;
}

export interface EstadoCarrito {
  /** Un pedido es de una sola cooperativa: el carrito también. */
  cooperativaId: number | null;
  items: ItemCarrito[];
  estado: 'armando' | 'enviando' | 'confirmado' | 'error';
  error: string | null;
  ultimoPedido: Pedido | null;
}

const estadoInicial: EstadoCarrito = {
  cooperativaId: null,
  items: [],
  estado: 'armando',
  error: null,
  ultimoPedido: null,
};

/** Redondea a 2 decimales sin el error de `Math.round(x * 100) / 100` (por ejemplo, con 1.005). */
function redondearA2Decimales(valor: number): number {
  return Number(`${Math.round(Number(`${valor}e2`))}e-2`);
}

/** Total del carrito en ARS, redondeado solo al final. */
export function totalCarrito(items: ItemCarrito[]): number {
  return redondearA2Decimales(items.reduce((suma, { producto, cantidad }) => suma + producto.precio * cantidad, 0));
}

/** RF3: confirma el carrito como pedido (POST /pedidos con la sesión del comprador). */
export const confirmarPedido = createAsyncThunk<
  Pedido,
  { nombre: string; telefono: string },
  { state: { carrito: EstadoCarrito; sesion: EstadoSesion }; rejectValue: FalloApi }
>('carrito/confirmarPedido', async (comprador, { getState, rejectWithValue }) => {
  const { carrito, sesion } = getState();
  try {
    const pedido = await pedirApi('/pedidos', {
      metodo: 'POST',
      token: sesion.token,
      body: {
        cooperativaId: carrito.cooperativaId,
        comprador,
        items: carrito.items.map(({ producto, cantidad }) => ({ productoId: producto.id, cantidad })),
      },
    });
    return pedido as Pedido;
  } catch (error) {
    return rejectWithValue(aFallo(error));
  }
});

const carritoSlice = createSlice({
  name: 'carrito',
  initialState: estadoInicial,
  reducers: {
    /** Suma una unidad, sin pasar el stock. Si el producto es de otra cooperativa, el carrito empieza de nuevo. */
    agregarAlCarrito(state, action: PayloadAction<{ cooperativaId: number; producto: Producto }>) {
      const { cooperativaId, producto } = action.payload;
      if (producto.stock <= 0) return;
      if (state.cooperativaId !== cooperativaId) {
        state.cooperativaId = cooperativaId;
        state.items = [];
      }
      const item = state.items.find((i) => i.producto.id === producto.id);
      if (item) item.cantidad = Math.min(item.cantidad + 1, producto.stock);
      else state.items.push({ producto, cantidad: 1 });
      state.estado = 'armando';
      state.error = null;
    },
    /** Fija la cantidad entre 1 y el stock; 0 o menos lo saca del carrito. */
    cambiarCantidad(state, action: PayloadAction<{ productoId: number; cantidad: number }>) {
      const { productoId, cantidad } = action.payload;
      const item = state.items.find((i) => i.producto.id === productoId);
      if (!item) return;
      if (cantidad <= 0) state.items = state.items.filter((i) => i.producto.id !== productoId);
      else item.cantidad = Math.min(Math.floor(cantidad), item.producto.stock);
      if (state.items.length === 0) state.cooperativaId = null;
    },
    vaciarCarrito() {
      return estadoInicial;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(confirmarPedido.pending, (state) => {
        state.estado = 'enviando';
        state.error = null;
      })
      .addCase(confirmarPedido.fulfilled, (_state, action) => ({
        ...estadoInicial,
        estado: 'confirmado',
        ultimoPedido: action.payload,
      }))
      .addCase(confirmarPedido.rejected, (state, action) => {
        state.estado = 'error';
        state.error = action.payload?.mensaje ?? 'No pudimos confirmar el pedido.';
      });
  },
});

export const { agregarAlCarrito, cambiarCantidad, vaciarCarrito } = carritoSlice.actions;
export const carritoReducer = carritoSlice.reducer;
