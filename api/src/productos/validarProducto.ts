import { ErrorDeNegocio } from '../errores/ErrorDeNegocio.js';
import { ENTERO_MAXIMO } from '../validaciones/aEnteroPositivo.js';

export interface DatosProducto {
  nombre: string;
  precio: number;
  stock: number;
}

/** Máximo de NUMERIC(12, 2): 10 dígitos enteros. */
const PRECIO_MAXIMO = 9_999_999_999.99;
const NOMBRE_MAXIMO = 100;

function validarNombre(valor: unknown): string {
  const nombre = typeof valor === 'string' ? valor.trim() : '';
  if (!nombre) throw new ErrorDeNegocio(400, 'El nombre es obligatorio');
  if (nombre.length > NOMBRE_MAXIMO) throw new ErrorDeNegocio(400, `El nombre admite hasta ${NOMBRE_MAXIMO} caracteres`);
  return nombre;
}

function validarPrecio(valor: unknown): number {
  const esValido =
    typeof valor === 'number' &&
    Number.isFinite(valor) &&
    valor >= 0 &&
    valor <= PRECIO_MAXIMO &&
    Math.round(valor * 100) / 100 === valor;
  if (!esValido) throw new ErrorDeNegocio(400, 'Precio inválido');
  return valor;
}

function validarStock(valor: unknown): number {
  const esValido = typeof valor === 'number' && Number.isInteger(valor) && valor >= 0 && valor <= ENTERO_MAXIMO;
  if (!esValido) throw new ErrorDeNegocio(400, 'Stock inválido');
  return valor;
}

function comoObjeto(body: unknown): Record<string, unknown> {
  if (typeof body !== 'object' || body === null || Array.isArray(body)) {
    throw new ErrorDeNegocio(400, 'El producto tiene que ser un objeto JSON');
  }
  return body as Record<string, unknown>;
}

/**
 * Valida el body de POST /productos: nombre, precio (ARS, hasta 2 decimales) y stock (entero ≥ 0).
 * @throws ErrorDeNegocio 400 con el primer problema.
 */
export function validarProductoNuevo(body: unknown): DatosProducto {
  const datos = comoObjeto(body);
  return { nombre: validarNombre(datos.nombre), precio: validarPrecio(datos.precio), stock: validarStock(datos.stock) };
}

/**
 * Valida el body de PATCH /productos/:id: al menos uno de nombre, precio o stock.
 * @throws ErrorDeNegocio 400 si no trae ningún campo o alguno es inválido.
 */
export function validarCambiosProducto(body: unknown): Partial<DatosProducto> {
  const datos = comoObjeto(body);
  const cambios: Partial<DatosProducto> = {};
  if (datos.nombre !== undefined) cambios.nombre = validarNombre(datos.nombre);
  if (datos.precio !== undefined) cambios.precio = validarPrecio(datos.precio);
  if (datos.stock !== undefined) cambios.stock = validarStock(datos.stock);
  if (Object.keys(cambios).length === 0) throw new ErrorDeNegocio(400, 'No hay cambios: mandá nombre, precio o stock');
  return cambios;
}
