import type { Producto } from '../types';
import { formatearPesos } from './formatearPesos';
import estilos from './TarjetaProducto.module.css';

interface Props {
  producto: Producto;
  /** Si se pasa y hay stock, muestra el botón «Agregar al carrito». */
  onAgregar?: (producto: Producto) => void;
}

/**
 * Tarjeta de un producto del catálogo.
 *
 * Muestra el nombre (como encabezado), el precio en pesos y el stock.
 * Si el stock es 0, muestra «Sin stock» en lugar del precio y del stock.
 *
 * @example
 * <TarjetaProducto producto={{ id: 1, nombre: 'Poncho de llama', precio: 45000, stock: 3 }} />
 */
export function TarjetaProducto({ producto, onAgregar }: Props) {
  const { nombre, precio, stock } = producto;
  const hayStock = stock > 0;

  return (
    <article className={estilos.tarjeta}>
      <h3 className={estilos.nombre}>{nombre}</h3>
      {hayStock ? (
        <>
          <p className={estilos.precio}>{formatearPesos(precio)}</p>
          <p className={estilos.stock}>Stock: {stock}</p>
          {onAgregar && (
            <button type="button" className={estilos.agregar} onClick={() => onAgregar(producto)}>
              Agregar al carrito
            </button>
          )}
        </>
      ) : (
        <p className={estilos.sinStock}>Sin stock</p>
      )}
    </article>
  );
}
