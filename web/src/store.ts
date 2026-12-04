import { configureStore } from '@reduxjs/toolkit';
import { carritoReducer } from './carrito/carritoSlice';
import { catalogoReducer } from './catalogo/catalogoSlice';
import { panelReducer } from './cooperativa/panelSlice';
import { guardarSesion, sesionReducer } from './sesion/sesionSlice';

/** Crea el store de la app. Los tests crean uno nuevo para cada caso. */
export function crearStore() {
  return configureStore({
    reducer: {
      catalogo: catalogoReducer,
      sesion: sesionReducer,
      carrito: carritoReducer,
      panel: panelReducer,
    },
  });
}

export type AppStore = ReturnType<typeof crearStore>;
export type RootState = ReturnType<AppStore['getState']>;
export type AppDispatch = AppStore['dispatch'];

export const store = crearStore();

// La sesión sobrevive a una recarga: se guarda en el navegador cada vez que cambia.
let sesionAnterior = store.getState().sesion;
store.subscribe(() => {
  const { sesion } = store.getState();
  if (sesion.token !== sesionAnterior.token) guardarSesion(sesion);
  sesionAnterior = sesion;
});
