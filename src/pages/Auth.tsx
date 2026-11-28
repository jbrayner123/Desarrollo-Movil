import { useState, type CSSProperties, type FormEvent } from 'react';
import { IonContent, IonPage } from '@ionic/react';
import { ArrowRight, Eye, EyeOff, Lock, Mail, MailCheck, MapPinned, UserRound } from 'lucide-react';
import WaveHeader from '../components/WaveHeader';
import ErrorBanner from '../components/ErrorBanner';
import { useApp } from '../context/AppContext';
import styles from './Auth.module.scss';

type Modo = 'login' | 'registro';

const CORREO_VALIDO = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** Inicio de sesion y registro con Supabase Auth. */
export default function Auth() {
  const { iniciarSesion, registrarse } = useApp();
  const [modo, setModo] = useState<Modo>('login');
  const [correo, setCorreo] = useState('');
  const [clave, setClave] = useState('');
  const [nombre, setNombre] = useState('');
  const [verClave, setVerClave] = useState(false);
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmar, setConfirmar] = useState(false);

  const registro = modo === 'registro';

  const cambiarModo = () => {
    setModo(registro ? 'login' : 'registro');
    setError(null);
    setConfirmar(false);
  };

  const validar = (): string | null => {
    if (registro && nombre.trim().length < 2) return 'Escribe tu nombre.';
    if (!CORREO_VALIDO.test(correo.trim())) return 'Escribe un correo válido.';
    if (clave.length < 6) return 'La contraseña debe tener al menos 6 caracteres.';
    return null;
  };

  const enviar = async (e: FormEvent) => {
    e.preventDefault();
    const problema = validar();
    if (problema) {
      setError(problema);
      return;
    }
    setCargando(true);
    setError(null);
    try {
      // Al iniciar sesion, el enrutador lleva al mapa automaticamente.
      if (registro) {
        const debeConfirmar = await registrarse(nombre, correo, clave);
        if (debeConfirmar) {
          setConfirmar(true);
          setModo('login');
        }
      } else {
        await iniciarSesion(correo, clave);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo completar la operación.');
    } finally {
      setCargando(false);
    }
  };

  return (
    <IonPage>
      <IonContent>
        <WaveHeader tall>
          <div className={styles.brand}>
            <span className={styles.logo}>
              <MapPinned aria-hidden="true" />
            </span>
            <span className={styles.brandName}>Alerta Campus</span>
          </div>
        </WaveHeader>

        <div className={styles.body} key={modo}>
          <h1 className="enter-up">{registro ? 'Crea tu cuenta' : 'Hola de nuevo'}</h1>
          <p className={`${styles.lead} enter-up`} style={{ '--i': 1 } as CSSProperties}>
            {registro ? 'Únete y ayuda a mantener el campus en buen estado.' : 'Reporta lo que necesita atención en el campus en segundos.'}
          </p>

          {confirmar && (
            <div className={`${styles.notice} enter-up`} role="status">
              <MailCheck aria-hidden="true" />
              <p>
                Te enviamos un correo a <strong>{correo.trim()}</strong>. Confírmalo y luego inicia sesión.
              </p>
            </div>
          )}

          <form className={styles.form} onSubmit={enviar} noValidate>
            {registro && (
              <div className="field enter-up" style={{ '--i': 2 } as CSSProperties}>
                <label htmlFor="nombre">Nombre</label>
                <div className="input-pill">
                  <UserRound aria-hidden="true" />
                  <input id="nombre" value={nombre} onChange={(e) => setNombre(e.target.value)} placeholder="Tu nombre" autoComplete="name" />
                </div>
              </div>
            )}
            <div className="field enter-up" style={{ '--i': 3 } as CSSProperties}>
              <label htmlFor="correo">Correo institucional</label>
              <div className="input-pill">
                <Mail aria-hidden="true" />
                <input
                  id="correo"
                  type="email"
                  inputMode="email"
                  autoComplete="email"
                  value={correo}
                  onChange={(e) => setCorreo(e.target.value)}
                  placeholder="nombre@uao.edu.co"
                />
              </div>
            </div>
            <div className="field enter-up" style={{ '--i': 4 } as CSSProperties}>
              <label htmlFor="clave">Contraseña</label>
              <div className="input-pill">
                <Lock aria-hidden="true" />
                <input
                  id="clave"
                  type={verClave ? 'text' : 'password'}
                  autoComplete={registro ? 'new-password' : 'current-password'}
                  value={clave}
                  onChange={(e) => setClave(e.target.value)}
                  placeholder={registro ? 'Mínimo 6 caracteres' : 'Tu contraseña'}
                />
                <button type="button" className={styles.eye} onClick={() => setVerClave((v) => !v)} aria-label={verClave ? 'Ocultar contraseña' : 'Mostrar contraseña'}>
                  {verClave ? <EyeOff /> : <Eye />}
                </button>
              </div>
            </div>

            {error && <ErrorBanner mensaje={error} />}

            <button type="submit" className="btn btn-peach btn-block enter-up" style={{ '--i': 5 } as CSSProperties} disabled={cargando}>
              {cargando ? <span className={styles.spinner} aria-label="Cargando" /> : registro ? 'Crear cuenta' : 'Iniciar sesión'}
              {!cargando && <ArrowRight aria-hidden="true" />}
            </button>
          </form>

          <div className={`${styles.divider} enter-up`} style={{ '--i': 6 } as CSSProperties}>
            <span>{registro ? '¿Ya tienes cuenta?' : '¿Primera vez aquí?'}</span>
          </div>

          <button type="button" className="btn btn-ink btn-block enter-up" style={{ '--i': 7 } as CSSProperties} onClick={cambiarModo}>
            {registro ? 'Iniciar sesión' : 'Crear cuenta'}
          </button>
        </div>
      </IonContent>
    </IonPage>
  );
}
