import { Catalogo } from './catalogo/Catalogo';

/** Por ahora el catálogo muestra la cooperativa 1; elegir cooperativa queda para otra tarea. */
const COOPERATIVA_INICIAL = 1;

export function App() {
  return (
    <main>
      <h1>Feria Andina</h1>
      <p>Productos de la Puna, directo de quien los hace.</p>
      <h2>Catálogo</h2>
      <Catalogo cooperativaId={COOPERATIVA_INICIAL} />
    </main>
  );
}
