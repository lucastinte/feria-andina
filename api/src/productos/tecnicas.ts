/** Técnicas con las que se puede filtrar el catálogo. La base solo acepta estas (o ninguna). */
export const TECNICAS = ['telar', 'tejido a mano', 'cerámica'] as const;

export type Tecnica = (typeof TECNICAS)[number];

export function esTecnica(valor: unknown): valor is Tecnica {
  return typeof valor === 'string' && (TECNICAS as readonly string[]).includes(valor);
}
