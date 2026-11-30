const formatoPesos = new Intl.NumberFormat('es-AR', { style: 'currency', currency: 'ARS' });

/** Formatea un monto en pesos argentinos: 45000 → "$ 45.000,00". */
export function formatearPesos(monto: number): string {
  return formatoPesos.format(monto);
}
