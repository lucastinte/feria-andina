import { useState } from 'react';
import estilos from './App.module.css';
import { PanelCooperativa } from './cooperativa/PanelCooperativa';
import { useAppSelector } from './hooks';
import { Encabezado } from './layout/Encabezado';
import { Ingreso } from './sesion/Ingreso';
import { Tienda } from './tienda/Tienda';

/**
 * Feria Andina: sin sesión o como comprador se ve la tienda; una cooperativa ve su panel.
 * La pantalla de ingreso se abre desde el encabezado o al confirmar un pedido.
 */
export function App() {
  const usuario = useAppSelector((s) => s.sesion.usuario);
  const [ingresando, setIngresando] = useState(false);
  const abrirIngreso = () => setIngresando(true);

  let contenido = <Tienda onIngresar={abrirIngreso} />;
  if (ingresando && !usuario) {
    contenido = <Ingreso onListo={() => setIngresando(false)} onCancelar={() => setIngresando(false)} />;
  } else if (usuario?.rol === 'cooperativa') {
    contenido = <PanelCooperativa />;
  }

  return (
    <>
      <Encabezado onIngresar={abrirIngreso} />
      <main className={estilos.contenido}>{contenido}</main>
    </>
  );
}
