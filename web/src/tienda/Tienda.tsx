import { useEffect, useState } from 'react';
import { Carrito } from '../carrito/Carrito';
import { agregarAlCarrito } from '../carrito/carritoSlice';
import { Catalogo } from '../catalogo/Catalogo';
import { cargarCooperativas } from '../catalogo/catalogoSlice';
import { useAppDispatch, useAppSelector } from '../hooks';
import estilos from './Tienda.module.css';

const POR_PAGINA = 20;

interface Props {
  onIngresar: () => void;
}

/** Vista del comprador: elige cooperativa, recorre su catálogo de a 20 y arma el pedido. */
export function Tienda({ onIngresar }: Props) {
  const dispatch = useAppDispatch();
  const { cooperativas, productos, estado } = useAppSelector((s) => s.catalogo);
  const carritoDe = useAppSelector((s) => s.carrito.cooperativaId);
  const ultimoPedido = useAppSelector((s) => s.carrito.ultimoPedido);
  const [elegida, setElegida] = useState<number | null>(null);
  const [pagina, setPagina] = useState(1);

  useEffect(() => {
    const pedido = dispatch(cargarCooperativas());
    return () => pedido.abort();
  }, [dispatch]);

  const cooperativaId = elegida ?? carritoDe ?? cooperativas[0]?.id ?? null;
  const actual = cooperativas.find((c) => c.id === cooperativaId);

  return (
    <div className={estilos.tienda}>
      <section className={estilos.catalogo} aria-labelledby="titulo-catalogo">
        <h1 id="titulo-catalogo">Catálogo</h1>
        <label className={estilos.selector}>
          Cooperativa
          <select
            value={cooperativaId ?? ''}
            onChange={(e) => {
              setElegida(Number(e.target.value));
              setPagina(1);
            }}
          >
            {cooperativas.map((c) => (
              <option key={c.id} value={c.id}>
                {c.nombre} · {c.localidad}
              </option>
            ))}
          </select>
        </label>
        {carritoDe !== null && carritoDe !== cooperativaId && (
          <p className={estilos.aviso}>Cada pedido es de una sola cooperativa: si agregás de esta, el carrito empieza de nuevo.</p>
        )}
        {cooperativaId !== null && (
          <Catalogo
            // Al confirmar un pedido cambia la key: el catálogo se vuelve a pedir y muestra el stock nuevo.
            key={ultimoPedido?.id ?? 0}
            cooperativaId={cooperativaId}
            pagina={pagina}
            onAgregar={(producto) => dispatch(agregarAlCarrito({ cooperativaId, producto }))}
          />
        )}
        {estado === 'listo' && (pagina > 1 || productos.length === POR_PAGINA) && (
          <nav className={estilos.paginas} aria-label={`Páginas del catálogo de ${actual?.nombre ?? 'la cooperativa'}`}>
            <button type="button" disabled={pagina === 1} onClick={() => setPagina(pagina - 1)}>
              Anterior
            </button>
            <span>Página {pagina}</span>
            <button type="button" disabled={productos.length < POR_PAGINA} onClick={() => setPagina(pagina + 1)}>
              Siguiente
            </button>
          </nav>
        )}
      </section>
      <Carrito onIngresar={onIngresar} />
    </div>
  );
}
