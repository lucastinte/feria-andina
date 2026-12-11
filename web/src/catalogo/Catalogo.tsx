import { useEffect } from 'react';
import type { Producto } from '../types';
import { useAppDispatch, useAppSelector } from '../hooks';
import { cargarProductos } from './catalogoSlice';
import type { Tecnica } from './tecnicas';
import estilos from './Catalogo.module.css';
import { TarjetaProducto } from './TarjetaProducto';

interface Props {
  cooperativaId: number;
  /** Página de 20 productos (por defecto, la primera). */
  pagina?: number;
  /** Si viene, solo los productos de esa técnica. */
  tecnica?: Tecnica;
  /** Si se pasa, cada tarjeta con stock muestra el botón «Agregar al carrito». */
  onAgregar?: (producto: Producto) => void;
}

/**
 * Catálogo de productos de una cooperativa.
 *
 * Al montarse (y cada vez que cambia `cooperativaId`) pide los productos a GET /api/productos
 * y los guarda en el slice `catalogo` de Redux. Muestra un aviso mientras carga, un mensaje
 * con role="alert" si falla, y una grilla de TarjetaProducto si sale bien.
 *
 * @example
 * <Catalogo cooperativaId={1} />
 */
export function Catalogo({ cooperativaId, pagina = 1, tecnica, onAgregar }: Props) {
  const dispatch = useAppDispatch();
  const { productos, estado, error } = useAppSelector((s) => s.catalogo);

  useEffect(() => {
    const pedido = dispatch(cargarProductos({ cooperativaId, pagina, tecnica }));
    // Si cambia la cooperativa, la página o la técnica, o se desmonta, cancelamos el pedido anterior.
    return () => pedido.abort();
  }, [dispatch, cooperativaId, pagina, tecnica]);

  if (estado === 'inicial' || estado === 'cargando') {
    return <p role="status">Cargando productos…</p>;
  }
  if (estado === 'error') {
    return <p role="alert">{error}</p>;
  }
  if (productos.length === 0) {
    return <p>{tecnica ? `No hay productos de ${tecnica} en esta cooperativa.` : 'Esta cooperativa todavía no tiene productos.'}</p>;
  }

  return (
    <ul className={estilos.grilla}>
      {productos.map((producto) => (
        <li key={producto.id}>
          <TarjetaProducto producto={producto} onAgregar={onAgregar} />
        </li>
      ))}
    </ul>
  );
}
