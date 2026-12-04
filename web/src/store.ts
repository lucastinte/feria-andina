import { configureStore } from '@reduxjs/toolkit';
import { catalogoReducer } from './catalogo/catalogoSlice';

/** Crea el store de la app. Los tests crean uno nuevo para cada caso. */
export function crearStore() {
  return configureStore({
    reducer: {
      catalogo: catalogoReducer,
    },
  });
}

export type AppStore = ReturnType<typeof crearStore>;
export type RootState = ReturnType<AppStore['getState']>;
export type AppDispatch = AppStore['dispatch'];

export const store = crearStore();
