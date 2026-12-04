import { createAsyncThunk, createSlice, isRejectedWithValue } from '@reduxjs/toolkit';
import { aFallo, type FalloApi, pedirApi } from '../api/cliente';
import type { Sesion, Usuario } from '../types';

export const CLAVE_SESION = 'feria-andina.sesion';

export interface EstadoSesion {
  token: string | null;
  usuario: Usuario | null;
  estado: 'inactivo' | 'enviando' | 'error';
  error: string | null;
}

function esSesion(dato: unknown): dato is Sesion {
  if (typeof dato !== 'object' || dato === null) return false;
  const { token, usuario } = dato as Record<string, unknown>;
  if (typeof token !== 'string' || typeof usuario !== 'object' || usuario === null) return false;
  const { id, nombre, rol } = usuario as Record<string, unknown>;
  return typeof id === 'number' && typeof nombre === 'string' && (rol === 'cooperativa' || rol === 'comprador');
}

/** Sesión guardada en este navegador (si hay una válida). */
function leerSesionGuardada(): Pick<EstadoSesion, 'token' | 'usuario'> {
  try {
    const guardada: unknown = JSON.parse(localStorage.getItem(CLAVE_SESION) ?? 'null');
    if (esSesion(guardada)) return { token: guardada.token, usuario: guardada.usuario };
  } catch {
    // Sin localStorage (tests en Node, modo privado): se empieza sin sesión.
  }
  return { token: null, usuario: null };
}

/** Guarda o borra la sesión del navegador. Lo llama el store cada vez que cambia. */
export function guardarSesion({ token, usuario }: Pick<EstadoSesion, 'token' | 'usuario'>): void {
  try {
    if (token && usuario) localStorage.setItem(CLAVE_SESION, JSON.stringify({ token, usuario }));
    else localStorage.removeItem(CLAVE_SESION);
  } catch {
    // Si no se puede guardar, la sesión dura hasta recargar.
  }
}

function crearThunkDeAcceso(nombre: string, ruta: string) {
  return createAsyncThunk<Sesion, Record<string, string>, { rejectValue: FalloApi }>(
    `sesion/${nombre}`,
    async (datos, { rejectWithValue }) => {
      try {
        const respuesta = await pedirApi(ruta, { metodo: 'POST', body: datos });
        return esSesion(respuesta) ? respuesta : rejectWithValue({ mensaje: 'Respuesta inesperada', status: 0 });
      } catch (error) {
        return rejectWithValue(aFallo(error));
      }
    },
  );
}

/** POST /auth/login con { email, clave }. */
export const ingresar = crearThunkDeAcceso('ingresar', '/auth/login');
/** POST /auth/registro con { nombre, email, telefono, clave } (solo compradores). */
export const registrarse = crearThunkDeAcceso('registrarse', '/auth/registro');

/** Cierra la sesión en la API (si falla, igual se cierra en el navegador). */
export const salir = createAsyncThunk<void, void, { state: { sesion: EstadoSesion } }>(
  'sesion/salir',
  async (_, { getState }) => {
    await pedirApi('/auth/logout', { metodo: 'POST', token: getState().sesion.token }).catch(() => undefined);
  },
);

const sesionSlice = createSlice({
  name: 'sesion',
  initialState: (): EstadoSesion => ({ ...leerSesionGuardada(), estado: 'inactivo', error: null }),
  reducers: {},
  extraReducers: (builder) => {
    for (const thunk of [ingresar, registrarse]) {
      builder
        .addCase(thunk.pending, (state) => {
          state.estado = 'enviando';
          state.error = null;
        })
        .addCase(thunk.fulfilled, (state, action) => {
          state.token = action.payload.token;
          state.usuario = action.payload.usuario;
          state.estado = 'inactivo';
        })
        .addCase(thunk.rejected, (state, action) => {
          state.estado = 'error';
          state.error = action.payload?.mensaje ?? 'Algo salió mal';
        });
    }
    builder
      .addCase(salir.fulfilled, (state) => {
        state.token = null;
        state.usuario = null;
      })
      // Si cualquier pedido a la API responde 401 (sesión vencida o cerrada), se sale.
      .addMatcher(isRejectedWithValue, (state, action) => {
        const fallo = action.payload as Partial<FalloApi> | undefined;
        if (fallo?.status === 401 && state.token) {
          state.token = null;
          state.usuario = null;
        }
      });
  },
});

export const sesionReducer = sesionSlice.reducer;
