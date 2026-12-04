import { useEffect, useState } from 'react';
import { formatearPesos } from '../catalogo/formatearPesos';
import { formatearFechaHora } from '../formatear';
import { useAppDispatch, useAppSelector } from '../hooks';
import type { Estado } from '../types';
import estilos from './Panel.module.css';
import { cambiarEstado, cargarPedidos } from './panelSlice';

export const NOMBRE_ESTADO: Record<Estado, string> = {
  recibido: 'Recibido',
  preparado: 'Preparado',
  entregado: 'Entregado',
  cancelado: 'Cancelado',
};

/** RF4: el paso siguiente de cada estado. `entregado` y `cancelado` no tienen. */
const SIGUIENTE: Partial<Record<Estado, { estado: Estado; texto: string }>> = {
  recibido: { estado: 'preparado', texto: 'Marcar preparado' },
  preparado: { estado: 'entregado', texto: 'Marcar entregado' },
};

/** Pedidos de la cooperativa, los más nuevos primero, con los botones para avanzar su estado. */
export function PedidosCooperativa() {
  const dispatch = useAppDispatch();
  const pedidos = useAppSelector((s) => s.panel.pedidos);
  const [filtro, setFiltro] = useState<Estado | 'todos'>('todos');

  useEffect(() => {
    void dispatch(cargarPedidos());
  }, [dispatch]);

  const visibles = filtro === 'todos' ? pedidos : pedidos.filter((p) => p.estado === filtro);

  return (
    <section aria-labelledby="titulo-pedidos">
      <h2 id="titulo-pedidos">Pedidos</h2>
      <label className={estilos.filtro}>
        Mostrar
        <select value={filtro} onChange={(e) => setFiltro(e.target.value as Estado | 'todos')}>
          <option value="todos">Todos</option>
          {Object.entries(NOMBRE_ESTADO).map(([valor, texto]) => (
            <option key={valor} value={valor}>
              {texto}
            </option>
          ))}
        </select>
      </label>
      {visibles.length === 0 ? (
        <p>No hay pedidos para mostrar.</p>
      ) : (
        <ul className={estilos.lista}>
          {visibles.map((pedido) => {
            const siguiente = SIGUIENTE[pedido.estado];
            return (
              <li key={pedido.id}>
                <article className={estilos.tarjeta} aria-label={`Pedido ${pedido.id}`}>
                  <header className={estilos.cabecera}>
                    <h3>Pedido #{pedido.id}</h3>
                    <span className={`${estilos.estado} ${estilos[pedido.estado]}`}>{NOMBRE_ESTADO[pedido.estado]}</span>
                  </header>
                  <p className={estilos.suave}>
                    {formatearFechaHora(pedido.creadoEn)} · {pedido.comprador.nombre} · {pedido.comprador.telefono}
                  </p>
                  <ul className={estilos.items}>
                    {pedido.items.map((item) => (
                      <li key={item.productoId}>
                        {item.cantidad} × {item.nombre} · {formatearPesos(item.precioUnitario * item.cantidad)}
                      </li>
                    ))}
                  </ul>
                  <p className={estilos.total}>Total {formatearPesos(pedido.total)}</p>
                  {siguiente && (
                    <div className={estilos.acciones}>
                      <button
                        type="button"
                        className={estilos.principal}
                        onClick={() => dispatch(cambiarEstado({ id: pedido.id, estado: siguiente.estado }))}
                      >
                        {siguiente.texto}
                      </button>
                      <button
                        type="button"
                        className={estilos.secundario}
                        onClick={() => dispatch(cambiarEstado({ id: pedido.id, estado: 'cancelado' }))}
                      >
                        Cancelar pedido
                      </button>
                    </div>
                  )}
                </article>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
