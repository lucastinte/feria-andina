import { useEffect } from 'react';
import { formatearPesos } from '../catalogo/formatearPesos';
import { formatearMes } from '../formatear';
import { useAppDispatch, useAppSelector } from '../hooks';
import estilos from './Panel.module.css';
import { cargarVentas } from './panelSlice';

/** RF5: qué se vende más (por producto) y cómo van los meses, sin contar pedidos cancelados. */
export function VentasCooperativa() {
  const dispatch = useAppDispatch();
  const ventas = useAppSelector((s) => s.panel.ventas);

  useEffect(() => {
    void dispatch(cargarVentas());
  }, [dispatch]);

  if (!ventas) return <p role="status">Cargando ventas…</p>;
  if (ventas.porProducto.length === 0) return <p>Todavía no hay ventas.</p>;

  const maximo = Math.max(...ventas.porProducto.map((v) => v.total));

  return (
    <section aria-labelledby="titulo-ventas">
      <h2 id="titulo-ventas">Ventas</h2>
      <h3>Por producto</h3>
      <table className={estilos.tabla}>
        <thead>
          <tr>
            <th scope="col">Producto</th>
            <th scope="col">Unidades</th>
            <th scope="col">Total</th>
          </tr>
        </thead>
        <tbody>
          {ventas.porProducto.map((v) => (
            <tr key={v.productoId}>
              <th scope="row">
                {v.nombre}
                <span className={estilos.barra} style={{ width: `${(v.total / maximo) * 100}%` }} aria-hidden="true" />
              </th>
              <td>{v.unidades}</td>
              <td>{formatearPesos(v.total)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <h3>Por mes</h3>
      <table className={estilos.tabla}>
        <thead>
          <tr>
            <th scope="col">Mes</th>
            <th scope="col">Pedidos</th>
            <th scope="col">Total</th>
          </tr>
        </thead>
        <tbody>
          {[...ventas.porMes].reverse().map((m) => (
            <tr key={m.mes}>
              <th scope="row">{formatearMes(m.mes)}</th>
              <td>{m.pedidos}</td>
              <td>{formatearPesos(m.total)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
