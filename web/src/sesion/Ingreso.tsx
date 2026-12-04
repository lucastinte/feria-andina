import { type FormEvent, useState } from 'react';
import { useAppDispatch, useAppSelector } from '../hooks';
import estilos from './Ingreso.module.css';
import { ingresar, registrarse } from './sesionSlice';

interface Props {
  onListo: () => void;
  onCancelar: () => void;
}

/**
 * Login simple con dos roles (RF1): cooperativas y compradores entran con email y clave.
 * Un comprador nuevo puede crear su cuenta. Los datos del formulario son locales (useState);
 * la sesión, compartida por toda la app, vive en Redux.
 */
export function Ingreso({ onListo, onCancelar }: Props) {
  const dispatch = useAppDispatch();
  const { estado, error } = useAppSelector((s) => s.sesion);
  const [modo, setModo] = useState<'ingresar' | 'registrarse'>('ingresar');
  const [campos, setCampos] = useState({ nombre: '', email: '', telefono: '', clave: '' });

  const cambiar = (campo: keyof typeof campos) => (e: { target: { value: string } }) =>
    setCampos((c) => ({ ...c, [campo]: e.target.value }));

  async function enviar(e: FormEvent) {
    e.preventDefault();
    const accion =
      modo === 'ingresar'
        ? ingresar({ email: campos.email, clave: campos.clave })
        : registrarse(campos);
    const resultado = await dispatch(accion);
    if (resultado.meta.requestStatus === 'fulfilled') onListo();
  }

  return (
    <section className={estilos.ingreso} aria-labelledby="titulo-ingreso">
      <h1 id="titulo-ingreso">{modo === 'ingresar' ? 'Ingresar' : 'Crear cuenta de comprador'}</h1>
      <form onSubmit={enviar} className={estilos.formulario}>
        {modo === 'registrarse' && (
          <>
            <label>
              Nombre
              <input value={campos.nombre} onChange={cambiar('nombre')} autoComplete="name" required />
            </label>
            <label>
              Teléfono (solo números)
              <input value={campos.telefono} onChange={cambiar('telefono')} inputMode="numeric" autoComplete="tel" required />
            </label>
          </>
        )}
        <label>
          Email
          <input type="email" value={campos.email} onChange={cambiar('email')} autoComplete="email" required />
        </label>
        <label>
          Clave
          <input
            type="password"
            value={campos.clave}
            onChange={cambiar('clave')}
            autoComplete={modo === 'ingresar' ? 'current-password' : 'new-password'}
            required
          />
        </label>
        {error && estado === 'error' && <p role="alert" className={estilos.error}>{error}</p>}
        <button type="submit" className={estilos.principal} disabled={estado === 'enviando'}>
          {modo === 'ingresar' ? 'Ingresar' : 'Crear cuenta'}
        </button>
      </form>
      <button
        type="button"
        className={estilos.secundario}
        onClick={() => setModo(modo === 'ingresar' ? 'registrarse' : 'ingresar')}
      >
        {modo === 'ingresar' ? '¿Sos comprador y no tenés cuenta? Creala' : 'Ya tengo cuenta'}
      </button>
      <button type="button" className={estilos.secundario} onClick={onCancelar}>
        Volver a la tienda
      </button>
    </section>
  );
}
