/** Error de la API con su código HTTP (0 = sin conexión). */
export class ErrorApi extends Error {
  readonly status: number;

  constructor(status: number, mensaje: string) {
    super(mensaje);
    this.name = 'ErrorApi';
    this.status = status;
  }
}

/** Lo que guardan los thunks cuando falla un pedido a la API. */
export interface FalloApi {
  mensaje: string;
  status: number;
}

interface Opciones {
  metodo?: 'GET' | 'POST' | 'PATCH' | 'DELETE';
  body?: unknown;
  token?: string | null;
  signal?: AbortSignal;
}

/**
 * Llama a la API (`/api` + ruta; en desarrollo Vite lo reenvía a localhost:3000).
 * Devuelve el JSON como `unknown`: el contrato lo fija docs/openapi.yaml y lo verifican los tests de la API.
 * @throws ErrorApi con el `{ error }` de la API, o "No hay conexión" si el servidor no responde.
 */
export async function pedirApi(ruta: string, { metodo = 'GET', body, token, signal }: Opciones = {}): Promise<unknown> {
  const headers: Record<string, string> = {};
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (token) headers.Authorization = `Bearer ${token}`;

  let respuesta: Response;
  try {
    respuesta = await fetch(`/api${ruta}`, {
      method: metodo,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
      signal,
    });
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') throw error;
    throw new ErrorApi(0, 'No hay conexión con el servidor');
  }

  if (respuesta.status === 204) return undefined;
  const datos: unknown = await respuesta.json().catch(() => undefined);
  if (!respuesta.ok) {
    const mensaje =
      typeof datos === 'object' && datos !== null && 'error' in datos && typeof datos.error === 'string'
        ? datos.error
        : 'Algo salió mal';
    throw new ErrorApi(respuesta.status, mensaje);
  }
  return datos;
}

/** Convierte cualquier error en un FalloApi para `rejectWithValue`. */
export function aFallo(error: unknown): FalloApi {
  return error instanceof ErrorApi
    ? { mensaje: error.message, status: error.status }
    : { mensaje: 'Algo salió mal', status: 0 };
}
