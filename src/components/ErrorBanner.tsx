import { AlertCircle, RotateCw } from 'lucide-react';
import styles from './ErrorBanner.module.scss';

interface ErrorBannerProps {
  mensaje: string;
  onReintentar?: () => void;
  ocupado?: boolean;
}

/** Mensaje de error claro con boton para reintentar la accion. */
export default function ErrorBanner({ mensaje, onReintentar, ocupado = false }: ErrorBannerProps) {
  return (
    <div className={styles.banner} role="alert">
      <AlertCircle className={styles.icon} aria-hidden="true" />
      <p>{mensaje}</p>
      {onReintentar && (
        <button type="button" className={styles.retry} onClick={onReintentar} disabled={ocupado}>
          <RotateCw aria-hidden="true" className={ocupado ? styles.spin : undefined} />
          Reintentar
        </button>
      )}
    </div>
  );
}
