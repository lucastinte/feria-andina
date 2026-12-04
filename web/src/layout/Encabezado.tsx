import { useAppDispatch, useAppSelector } from '../hooks';
import { salir } from '../sesion/sesionSlice';
import estilos from './Encabezado.module.css';

interface Props {
  onIngresar: () => void;
}

/** Barra superior: marca, quién está conectado y el botón para ingresar o salir. */
export function Encabezado({ onIngresar }: Props) {
  const dispatch = useAppDispatch();
  const usuario = useAppSelector((s) => s.sesion.usuario);

  return (
    <header className={estilos.encabezado}>
      <div>
        <p className={estilos.marca}>Feria Andina</p>
        <p className={estilos.lema}>Productos de la Puna, directo de quien los hace</p>
      </div>
      {usuario ? (
        <div className={estilos.usuario}>
          <span>
            {usuario.nombre} · {usuario.rol === 'cooperativa' ? 'Cooperativa' : 'Comprador'}
          </span>
          <button type="button" className={estilos.boton} onClick={() => dispatch(salir())}>
            Salir
          </button>
        </div>
      ) : (
        <button type="button" className={estilos.boton} onClick={onIngresar}>
          Ingresar
        </button>
      )}
    </header>
  );
}
