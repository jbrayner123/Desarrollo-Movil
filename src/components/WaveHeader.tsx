import type { ReactNode } from 'react';
import styles from './WaveHeader.module.scss';

interface WaveHeaderProps {
  children: ReactNode;
  /** Alto extra del bloque oscuro (por ejemplo en la pantalla de acceso). */
  tall?: boolean;
}

/**
 * Encabezado organico: bloque azul noche cuyo borde inferior "gotea" sobre el fondo
 * blanco, inspirado en la referencia visual.
 */
export default function WaveHeader({ children, tall = false }: WaveHeaderProps) {
  return (
    <header className={`${styles.header} ${tall ? styles.tall : ''}`}>
      <div className={styles.inner}>{children}</div>
      <svg className={styles.wave} viewBox="0 0 400 64" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0,0 H400 V24 C392,24 388,40 376,40 C362,40 362,20 340,20 C318,20 318,54 302,54 C286,54 288,26 264,26 C242,26 238,38 222,38 C206,38 206,18 182,18 C162,18 158,60 142,60 C126,60 128,28 106,28 C86,28 82,44 66,44 C50,44 48,22 28,22 C14,22 8,32 0,32 Z" />
      </svg>
      <span className={`${styles.drop} ${styles.dropA}`} aria-hidden="true" />
      <span className={`${styles.drop} ${styles.dropB}`} aria-hidden="true" />
    </header>
  );
}
