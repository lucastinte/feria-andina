import { randomBytes, scrypt, timingSafeEqual } from 'node:crypto';

function derivar(clave: string, sal: Buffer): Promise<Buffer> {
  return new Promise((resolver, rechazar) => {
    scrypt(clave, sal, 64, (error, clavePlana) => (error ? rechazar(error) : resolver(clavePlana)));
  });
}

/** Hashea una clave con scrypt y una sal aleatoria. Formato: `scrypt$<sal hex>$<hash hex>`. */
export async function hashearClave(clave: string): Promise<string> {
  const sal = randomBytes(16);
  const hash = await derivar(clave, sal);
  return `scrypt$${sal.toString('hex')}$${hash.toString('hex')}`;
}

/** Compara una clave con su hash en tiempo constante. Un hash con otro formato nunca coincide. */
export async function verificarClave(clave: string, guardado: string): Promise<boolean> {
  const [algoritmo, salHex, hashHex] = guardado.split('$');
  if (algoritmo !== 'scrypt' || !salHex || !hashHex) return false;
  const esperado = Buffer.from(hashHex, 'hex');
  const calculado = await derivar(clave, Buffer.from(salHex, 'hex'));
  return esperado.length === calculado.length && timingSafeEqual(esperado, calculado);
}
