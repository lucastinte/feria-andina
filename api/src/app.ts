import express, { type Express } from 'express';
import type { BaseDeDatos } from './baseDeDatos.js';
import { manejarErrores } from './errores/manejarErrores.js';
import { crearRutasPedidos } from './pedidos/pedidosRutas.js';
import { crearRutasProductos } from './productos/productosRutas.js';

/** Arma la app de Express. Recibe la base por parámetro para poder testearla con una base de prueba o una falsa. */
export function crearApp(db: BaseDeDatos): Express {
  const app = express();
  app.disable('x-powered-by'); // no anunciar qué servidor usamos (OWASP A02)
  app.use(express.json());

  app.get('/health', (_req, res) => {
    res.json({ ok: true });
  });

  app.use(crearRutasProductos(db));
  app.use(crearRutasPedidos(db));
  app.use((_req, res) => {
    res.status(404).json({ error: 'Ruta no encontrada' });
  });
  app.use(manejarErrores);
  return app;
}
