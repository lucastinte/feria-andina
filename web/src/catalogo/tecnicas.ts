/** Técnicas para filtrar el catálogo. Tienen que coincidir con las que acepta la API. */
export const TECNICAS = ['telar', 'tejido a mano', 'cerámica'] as const;

export type Tecnica = (typeof TECNICAS)[number];
