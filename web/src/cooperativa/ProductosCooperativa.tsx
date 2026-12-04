import { type FormEvent, useEffect, useState } from 'react';
import { formatearPesos } from '../catalogo/formatearPesos';
import { useAppDispatch, useAppSelector } from '../hooks';
import type { Producto } from '../types';
import estilos from './Panel.module.css';
import { borrarProducto, cargarMisProductos, crearProducto, modificarProducto } from './panelSlice';

/** Fila editable: precio y stock se guardan con «Guardar»; la baja pide confirmación. */
function FilaProducto({ producto }: { producto: Producto }) {
  const dispatch = useAppDispatch();
  const [precio, setPrecio] = useState(String(producto.precio));
  const [stock, setStock] = useState(String(producto.stock));
  const [confirmando, setConfirmando] = useState(false);
  const cambio = Number(precio) !== producto.precio || Number(stock) !== producto.stock;

  return (
    <article className={estilos.tarjeta} aria-label={producto.nombre}>
      <h3>{producto.nombre}</h3>
      <p className={estilos.suave}>
        Ahora: {formatearPesos(producto.precio)} · {producto.stock > 0 ? `stock ${producto.stock}` : 'sin stock'}
      </p>
      <div className={estilos.campos}>
        <label>
          Precio ($)
          <input type="number" min="0" step="0.01" value={precio} onChange={(e) => setPrecio(e.target.value)} />
        </label>
        <label>
          Stock
          <input type="number" min="0" step="1" value={stock} onChange={(e) => setStock(e.target.value)} />
        </label>
      </div>
      <div className={estilos.acciones}>
        <button
          type="button"
          className={estilos.principal}
          disabled={!cambio}
          onClick={() =>
            dispatch(modificarProducto({ id: producto.id, cambios: { precio: Number(precio), stock: Number(stock) } }))
          }
        >
          Guardar
        </button>
        {confirmando ? (
          <button type="button" className={estilos.peligro} onClick={() => dispatch(borrarProducto(producto.id))}>
            Confirmar baja
          </button>
        ) : (
          <button type="button" className={estilos.secundario} onClick={() => setConfirmando(true)}>
            Dar de baja
          </button>
        )}
      </div>
    </article>
  );
}

/** RF2: alta, modificación y baja de los productos de la cooperativa. */
export function ProductosCooperativa({ cooperativaId }: { cooperativaId: number }) {
  const dispatch = useAppDispatch();
  const productos = useAppSelector((s) => s.panel.productos);
  const [nuevo, setNuevo] = useState({ nombre: '', precio: '', stock: '' });

  useEffect(() => {
    void dispatch(cargarMisProductos(cooperativaId));
  }, [dispatch, cooperativaId]);

  async function publicar(e: FormEvent) {
    e.preventDefault();
    const resultado = await dispatch(
      crearProducto({ nombre: nuevo.nombre, precio: Number(nuevo.precio), stock: Number(nuevo.stock) }),
    );
    if (resultado.meta.requestStatus === 'fulfilled') setNuevo({ nombre: '', precio: '', stock: '' });
  }

  return (
    <section aria-labelledby="titulo-productos">
      <h2 id="titulo-productos">Productos</h2>
      <form onSubmit={publicar} className={estilos.tarjeta} aria-label="Publicar producto">
        <h3>Publicar un producto</h3>
        <div className={estilos.campos}>
          <label>
            Nombre
            <input value={nuevo.nombre} onChange={(e) => setNuevo({ ...nuevo, nombre: e.target.value })} required />
          </label>
          <label>
            Precio ($)
            <input
              type="number"
              min="0"
              step="0.01"
              value={nuevo.precio}
              onChange={(e) => setNuevo({ ...nuevo, precio: e.target.value })}
              required
            />
          </label>
          <label>
            Stock
            <input
              type="number"
              min="0"
              step="1"
              value={nuevo.stock}
              onChange={(e) => setNuevo({ ...nuevo, stock: e.target.value })}
              required
            />
          </label>
        </div>
        <button type="submit" className={estilos.principal}>
          Publicar
        </button>
      </form>
      <ul className={estilos.lista}>
        {productos.map((producto) => (
          // La key incluye precio y stock: al guardar, la fila se rearma con los valores nuevos.
          <li key={`${producto.id}-${producto.precio}-${producto.stock}`}>
            <FilaProducto producto={producto} />
          </li>
        ))}
      </ul>
    </section>
  );
}
