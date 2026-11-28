import { useIonRouter } from '@ionic/react';
import { useLocation } from 'react-router-dom';
import { List, Map, UserRound } from 'lucide-react';
import styles from './BottomNav.module.scss';

const ITEMS = [
  { path: '/app/mapa', label: 'Mapa', Icon: Map },
  { path: '/app/reportes', label: 'Reportes', Icon: List },
  { path: '/app/perfil', label: 'Perfil', Icon: UserRound }
];

/** Barra inferior flotante en azul noche con iconos minimalistas. */
export default function BottomNav() {
  const router = useIonRouter();
  const { pathname } = useLocation();
  if (!pathname.startsWith('/app/')) return null;

  return (
    <nav className={styles.wrap} aria-label="Navegación principal">
      <div className={styles.bar}>
        {ITEMS.map(({ path, label, Icon }) => {
          const active = pathname.startsWith(path);
          return (
            <button
              key={path}
              type="button"
              className={`${styles.item} ${active ? styles.active : ''}`}
              aria-label={label}
              aria-current={active ? 'page' : undefined}
              onClick={() => !active && router.push(path, 'none', 'replace')}
            >
              <Icon aria-hidden="true" />
              {active && <span>{label}</span>}
            </button>
          );
        })}
      </div>
    </nav>
  );
}
