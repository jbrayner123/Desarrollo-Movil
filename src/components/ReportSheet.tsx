import { useEffect, useRef, useState, type PointerEvent } from 'react';
import { CalendarDays, Droplets, MapPin, Mountain, Thermometer, X } from 'lucide-react';
import type { Reporte } from '../types';
import { ICONO_CATEGORIA, fechaLarga } from './categoria';
import MetricCard from './MetricCard';
import styles from './ReportSheet.module.scss';

interface ReportSheetProps {
  reporte: Reporte | null;
  onClose: () => void;
}

/** Distancia (px) que hay que arrastrar hacia abajo para cerrar la hoja. */
const UMBRAL_CIERRE = 110;

/** Hoja inferior con el detalle de un reporte. Se cierra con la X, tocando fuera o deslizando hacia abajo. */
export default function ReportSheet({ reporte, onClose }: ReportSheetProps) {
  const [arrastre, setArrastre] = useState(0);
  const [saliendo, setSaliendo] = useState(false);
  const inicioY = useRef<number | null>(null);

  // Mientras la hoja esta abierta se oculta la barra inferior para no taparla.
  useEffect(() => {
    document.body.classList.toggle('hoja-abierta', !!reporte);
    setArrastre(0);
    setSaliendo(false);
    return () => document.body.classList.remove('hoja-abierta');
  }, [reporte]);

  if (!reporte) return null;
  const Icono = ICONO_CATEGORIA[reporte.categoria];

  // Cierre con animacion de salida.
  const cerrar = () => {
    setSaliendo(true);
    window.setTimeout(onClose, 260);
  };

  const alPresionar = (e: PointerEvent) => {
    inicioY.current = e.clientY;
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  };
  const alMover = (e: PointerEvent) => {
    if (inicioY.current === null) return;
    setArrastre(Math.max(0, e.clientY - inicioY.current));
  };
  const alSoltar = () => {
    if (inicioY.current === null) return;
    inicioY.current = null;
    if (arrastre > UMBRAL_CIERRE) cerrar();
    else setArrastre(0);
  };

  return (
    <>
      <div className={`${styles.backdrop} ${saliendo ? styles.backdropOut : ''}`} onClick={cerrar} aria-hidden="true" />
      <section
        className={`${styles.sheet} ${saliendo ? styles.sheetOut : ''} ${arrastre > 0 ? styles.dragging : ''}`}
        style={arrastre > 0 ? { transform: `translateY(${arrastre}px)` } : undefined}
        role="dialog"
        aria-label={`Reporte de ${reporte.categoria}`}
      >
        <div className={styles.grab} onPointerDown={alPresionar} onPointerMove={alMover} onPointerUp={alSoltar} onPointerCancel={alSoltar}>
          <span className={styles.handle} aria-hidden="true" />
          <div className={styles.head}>
            <span className={styles.badge}>
              <Icono aria-hidden="true" />
              {reporte.categoria}
            </span>
            <button type="button" className={styles.close} onClick={cerrar} onPointerDown={(e) => e.stopPropagation()} aria-label="Cerrar">
              <X />
            </button>
          </div>
        </div>

        <p className={styles.desc}>{reporte.descripcion}</p>

        <div className={styles.meta}>
          <span>
            <CalendarDays aria-hidden="true" />
            {fechaLarga(reporte.createdAt)}
          </span>
          <span>
            <MapPin aria-hidden="true" />
            {reporte.latitud.toFixed(5)}, {reporte.longitud.toFixed(5)}
          </span>
        </div>

        <div className={styles.metrics}>
          <MetricCard Icon={Thermometer} label="Temperatura" value={reporte.temperaturaC.toFixed(1)} unit="°C" tone="peach" />
          <MetricCard Icon={Mountain} label="Elevación" value={String(Math.round(reporte.elevacionM))} unit="m" tone="ink" />
          <MetricCard Icon={Droplets} label="Humedad" value={String(Math.round(reporte.humedadPct))} unit="%" tone="light" />
        </div>
      </section>
    </>
  );
}
