// Script de prueba rápida de casos borde. Correr desde la raíz, en una rama con calcularTotal:
//   npx tsx docs/evidencia/sonda-casos-borde.ts

import { calcularTotal } from '../../web/src/carrito/calcularTotal';
const casos: [string, Parameters<typeof calcularTotal>[0]][] = [
  ['descuento 1.5 (150%)', [{ precio: 1000, cantidad: 1, descuento: 1.5 }]],
  ['descuento 15 (quiso decir 15%)', [{ precio: 1000, cantidad: 1, descuento: 15 }]],
  ['descuento -0.2', [{ precio: 1000, cantidad: 1, descuento: -0.2 }]],
  ['precio 1.005 x1 (esperado 1.01)', [{ precio: 1.005, cantidad: 1 }]],
  ['precio 10.075 x1 (esperado 10.08)', [{ precio: 10.075, cantidad: 1 }]],
  ['cantidad NaN', [{ precio: 100, cantidad: NaN }]],
  ['precio negativo', [{ precio: -500, cantidad: 2 }]],
  ['cantidad 0.5 (medio kilo)', [{ precio: 3000, cantidad: 0.5 }]],
];
 for (const [n, c] of casos) { let r; try { r = calcularTotal(c); } catch (e) { r = 'Error: ' + (e as Error).message; } console.log(n.padEnd(36), '→', r); } 
