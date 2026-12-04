import { useState } from 'react';
import { useAppSelector } from '../hooks';
import estilos from './Panel.module.css';
import { PedidosCooperativa } from './PedidosCooperativa';
import { ProductosCooperativa } from './ProductosCooperativa';
import { VentasCooperativa } from './VentasCooperativa';

const SECCIONES = [
  { id: 'pedidos', texto: 'Pedidos' },
  { id: 'productos', texto: 'Productos' },
  { id: 'ventas', texto: 'Ventas' },
] as const;

type Seccion = (typeof SECCIONES)[number]['id'];

/** Panel de la cooperativa: pedidos (RF4), productos (RF2) y ventas (RF5). */
export function PanelCooperativa() {
  const { usuario } = useAppSelector((s) => s.sesion);
  const error = useAppSelector((s) => s.panel.error);
  const [seccion, setSeccion] = useState<Seccion>('pedidos');

  if (!usuario?.cooperativaId) return null;

  return (
    <div>
      <nav className={estilos.secciones} aria-label="Secciones del panel">
        {SECCIONES.map((s) => (
          <button
            key={s.id}
            type="button"
            aria-pressed={seccion === s.id}
            className={seccion === s.id ? estilos.activa : undefined}
            onClick={() => setSeccion(s.id)}
          >
            {s.texto}
          </button>
        ))}
      </nav>
      {error && <p role="alert" className={estilos.error}>{error}</p>}
      {seccion === 'pedidos' && <PedidosCooperativa />}
      {seccion === 'productos' && <ProductosCooperativa cooperativaId={usuario.cooperativaId} />}
      {seccion === 'ventas' && <VentasCooperativa />}
    </div>
  );
}
