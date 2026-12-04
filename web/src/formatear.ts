const fechaHora = new Intl.DateTimeFormat('es-AR', {
  dateStyle: 'short',
  timeStyle: 'short',
  timeZone: 'America/Argentina/Jujuy',
});
const mesAnio = new Intl.DateTimeFormat('es-AR', { month: 'long', year: 'numeric', timeZone: 'UTC' });

/** "2026-12-03T13:15:00.000Z" → "3/12/26, 10:15" (hora de Jujuy). */
export function formatearFechaHora(iso: string): string {
  return fechaHora.format(new Date(iso));
}

/** "2026-11" → "noviembre de 2026". */
export function formatearMes(mes: string): string {
  const [anio, numero] = mes.split('-').map(Number);
  return mesAnio.format(new Date(Date.UTC(anio ?? 1970, (numero ?? 1) - 1, 1)));
}
