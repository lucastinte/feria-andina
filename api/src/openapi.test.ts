import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { crearApp } from './app.js';
import type { BaseDeDatos } from './baseDeDatos.js';

// Compara las rutas que existen en Express con las documentadas en docs/openapi.yaml.
// Si alguien agrega, borra o renombra una ruta sin actualizar el contrato, este test falla en el pipeline.

const METODOS = ['get', 'post', 'put', 'patch', 'delete'];

function rutasDelOpenApi(): string[] {
  const yaml = readFileSync(new URL('../../docs/openapi.yaml', import.meta.url), 'utf8');
  const seccionPaths = yaml.slice(yaml.indexOf('\npaths:\n'), yaml.indexOf('\ncomponents:\n'));
  const rutas: string[] = [];
  let rutaActual = '';
  for (const linea of seccionPaths.split('\n')) {
    const ruta = /^ {2}(\/\S*):\s*$/.exec(linea);
    if (ruta?.[1]) rutaActual = ruta[1].replace(/\{(\w+)\}/g, ':$1');
    const metodo = /^ {4}(\w+):\s*$/.exec(linea);
    if (metodo?.[1] && METODOS.includes(metodo[1])) rutas.push(`${metodo[1].toUpperCase()} ${rutaActual}`);
  }
  return rutas.sort();
}

interface Capa {
  route?: { path: string; methods: Record<string, boolean> };
  handle?: { stack?: Capa[] };
}

function rutasDeExpress(): string[] {
  const sinBase: BaseDeDatos = {
    query: () => Promise.reject(new Error('sin base')),
    transaccion: () => Promise.reject(new Error('sin base')),
  };
  const app = crearApp(sinBase) as unknown as { router: { stack: Capa[] } };
  const rutas: string[] = [];
  const recorrer = (capas: Capa[]) => {
    for (const capa of capas) {
      if (capa.route) {
        for (const metodo of Object.keys(capa.route.methods)) rutas.push(`${metodo.toUpperCase()} ${capa.route.path}`);
      } else if (capa.handle?.stack) {
        recorrer(capa.handle.stack);
      }
    }
  };
  recorrer(app.router.stack);
  return rutas.sort();
}

describe('docs/openapi.yaml', () => {
  it('documenta exactamente las rutas que existen en la API', () => {
    expect(rutasDelOpenApi()).toEqual(rutasDeExpress());
  });
});
