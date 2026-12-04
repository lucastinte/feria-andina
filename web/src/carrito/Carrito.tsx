import { type FormEvent, useState } from 'react';
import { formatearPesos } from '../catalogo/formatearPesos';
import { useAppDispatch, useAppSelector } from '../hooks';
import estilos from './Carrito.module.css';
import { cambiarCantidad, confirmarPedido, totalCarrito } from './carritoSlice';

interface Props {
  onIngresar: () => void;
}

/**
 * Carrito del comprador (RF3): cantidades entre 1 y el stock, total y confirmación del pedido.
 * Para confirmar hay que haber ingresado como comprador.
 */
export function Carrito({ onIngresar }: Props) {
  const dispatch = useAppDispatch();
  const { items, estado, error, ultimoPedido } = useAppSelector((s) => s.carrito);
  const usuario = useAppSelector((s) => s.sesion.usuario);
  const [nombre, setNombre] = useState(usuario?.nombre ?? '');
  const [telefono, setTelefono] = useState('');

  function confirmar(e: FormEvent) {
    e.preventDefault();
    void dispatch(confirmarPedido({ nombre, telefono }));
  }

  if (items.length === 0) {
    return (
      <aside className={estilos.carrito} aria-label="Carrito">
        <h2>Tu pedido</h2>
        {estado === 'confirmado' && ultimoPedido ? (
          <p role="status" className={estilos.exito}>
            ¡Pedido #{ultimoPedido.id} confirmado! Total {formatearPesos(ultimoPedido.total)}. La cooperativa ya lo recibió.
          </p>
        ) : (
          <p>Todavía no agregaste productos.</p>
        )}
      </aside>
    );
  }

  return (
    <aside className={estilos.carrito} aria-label="Carrito">
      <h2>Tu pedido</h2>
      <ul className={estilos.items}>
        {items.map(({ producto, cantidad }) => (
          <li key={producto.id} className={estilos.item}>
            <span className={estilos.nombre}>{producto.nombre}</span>
            <span className={estilos.cantidad}>
              <button
                type="button"
                aria-label={`Quitar una unidad de ${producto.nombre}`}
                onClick={() => dispatch(cambiarCantidad({ productoId: producto.id, cantidad: cantidad - 1 }))}
              >
                −
              </button>
              <span>{cantidad}</span>
              <button
                type="button"
                aria-label={`Sumar una unidad de ${producto.nombre}`}
                disabled={cantidad >= producto.stock}
                onClick={() => dispatch(cambiarCantidad({ productoId: producto.id, cantidad: cantidad + 1 }))}
              >
                +
              </button>
            </span>
            <span>{formatearPesos(producto.precio * cantidad)}</span>
          </li>
        ))}
      </ul>
      <p className={estilos.total}>Total: {formatearPesos(totalCarrito(items))}</p>

      {usuario?.rol === 'comprador' ? (
        <form onSubmit={confirmar} className={estilos.formulario}>
          <label>
            Nombre para el pedido
            <input value={nombre} onChange={(e) => setNombre(e.target.value)} required />
          </label>
          <label>
            Teléfono de contacto (solo números)
            <input value={telefono} onChange={(e) => setTelefono(e.target.value)} inputMode="numeric" required />
          </label>
          {error && <p role="alert" className={estilos.error}>{error}</p>}
          <button type="submit" className={estilos.confirmar} disabled={estado === 'enviando'}>
            Confirmar pedido
          </button>
        </form>
      ) : (
        <button type="button" className={estilos.confirmar} onClick={onIngresar}>
          Ingresá como comprador para confirmar
        </button>
      )}
    </aside>
  );
}
