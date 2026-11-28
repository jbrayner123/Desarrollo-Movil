import { IonContent, IonPage } from '@ionic/react';
import { Building2, CircleDot, Construction, LogOut, Mail } from 'lucide-react';
import WaveHeader from '../components/WaveHeader';
import { useApp } from '../context/AppContext';
import styles from './ProfilePage.module.scss';

/** Perfil del usuario con su resumen de reportes y cierre de sesion. */
export default function ProfilePage() {
  const { usuario, reportes, cerrarSesion } = useApp();

  // Solo cuentan los reportes creados por este usuario.
  const mios = reportes.filter((r) => r.userId === usuario?.id);
  const cuenta = (c: string) => mios.filter((r) => r.categoria === c).length;
  const iniciales = (usuario?.nombre ?? 'U')
    .split(' ')
    .slice(0, 2)
    .map((p) => p[0])
    .join('');

  // Al cerrar sesion, el enrutador lleva de vuelta a la pantalla de acceso.
  const salir = () => cerrarSesion();

  return (
    <IonPage>
      <IonContent>
        <WaveHeader>
          <div className={styles.head}>
            <span className={styles.avatar}>{iniciales}</span>
            <h1>{usuario?.nombre}</h1>
            <p>
              <Mail aria-hidden="true" />
              {usuario?.correo}
            </p>
          </div>
        </WaveHeader>

        <div className={styles.body}>
          <p className={styles.section}>Tus aportes al campus</p>
          <div className={styles.grid}>
            <div className={styles.big}>
              <strong>{mios.length}</strong>
              <span>Reportes creados</span>
            </div>
            <div>
              <Construction aria-hidden="true" />
              <strong>{cuenta('Obstáculo')}</strong>
              <span>Obstáculos</span>
            </div>
            <div>
              <Building2 aria-hidden="true" />
              <strong>{cuenta('Infraestructura')}</strong>
              <span>Infraestructura</span>
            </div>
            <div>
              <CircleDot aria-hidden="true" />
              <strong>{cuenta('Otro')}</strong>
              <span>Otros</span>
            </div>
          </div>

          <button type="button" className="btn btn-ink btn-block" onClick={salir}>
            <LogOut aria-hidden="true" />
            Cerrar sesión
          </button>
        </div>
      </IonContent>
    </IonPage>
  );
}
