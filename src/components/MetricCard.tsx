import type { LucideIcon } from 'lucide-react';
import styles from './MetricCard.module.scss';

interface MetricCardProps {
  Icon: LucideIcon;
  label: string;
  value: string;
  unit: string;
  /** ink = tarjeta oscura; peach = acento; light = clara con borde. */
  tone?: 'ink' | 'peach' | 'light';
  loading?: boolean;
}

/** Tarjeta compacta tipo dashboard para una metrica (clima, elevacion, eje). */
export default function MetricCard({ Icon, label, value, unit, tone = 'ink', loading = false }: MetricCardProps) {
  return (
    <div className={`${styles.card} ${styles[tone]}`}>
      <div className={styles.top}>
        <span className={styles.icon}>
          <Icon aria-hidden="true" />
        </span>
        <span className={styles.label}>{label}</span>
      </div>
      <p className={styles.value}>
        {loading ? <span className={styles.skeleton} /> : value}
        {!loading && <small>{unit}</small>}
      </p>
    </div>
  );
}
