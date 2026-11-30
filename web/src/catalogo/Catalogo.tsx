import { useEffect } from 'react';
import { useAppDispatch, useAppSelector } from '../hooks';
import { cargarProductos } from './catalogoSlice';
import estilos from './Catalogo.module.css';
import { TarjetaProducto } from './TarjetaProducto';

interface Props {
  cooperativaId: number;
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
export function Catalogo({ cooperativaId }: Props) {
  const dispatch = useAppDispatch();
  const { productos, estado, error } = useAppSelector((s) => s.catalogo);

  useEffect(() => {
    const pedido = dispatch(cargarProductos({ cooperativaId }));
    // Si cambia la cooperativa o se desmonta, cancelamos el pedido anterior.
    return () => pedido.abort();
  }, [dispatch, cooperativaId]);

  if (estado === 'inicial' || estado === 'cargando') {
    return <p role="status">Cargando productos…</p>;
  }
  if (estado === 'error') {
    return <p role="alert">{error}</p>;
  }
  if (productos.length === 0) {
    return <p>Esta cooperativa todavía no tiene productos.</p>;
  }

  return (
    <ul className={estilos.grilla}>
      {productos.map((producto) => (
        <li key={producto.id}>
          <TarjetaProducto producto={producto} />
        </li>
      ))}
    </ul>
  );
}
