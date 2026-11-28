import { useMemo, useState, type CSSProperties } from 'react';
import { IonContent, IonPage } from '@ionic/react';
import { Mountain, Thermometer } from 'lucide-react';
import WaveHeader from '../components/WaveHeader';
import ReportSheet from '../components/ReportSheet';
import ErrorBanner from '../components/ErrorBanner';
import { ICONO_CATEGORIA, fechaCorta } from '../components/categoria';
import { useApp } from '../context/AppContext';
import { CATEGORIAS, type Categoria, type Reporte } from '../types';
import styles from './ReportsPage.module.scss';

type Filtro = 'Todos' | Categoria;

/** Lista de reportes con resumen y filtro por categoria. */
export default function ReportsPage() {
  const { reportes, cargandoReportes, errorReportes, recargarReportes } = useApp();
  const [filtro, setFiltro] = useState<Filtro>('Todos');
  const [seleccion, setSeleccion] = useState<Reporte | null>(null);

  const lista = useMemo(() => (filtro === 'Todos' ? reportes : reportes.filter((r) => r.categoria === filtro)), [reportes, filtro]);
  const hoy = reportes.filter((r) => Date.now() - new Date(r.createdAt).getTime() < 86_400_000).length;

  return (
    <IonPage>
      <IonContent>
        <WaveHeader>
          <p className={styles.over}>Campus</p>
          <h1 className={styles.title}>Reportes</h1>
          <div className={styles.stats}>
            <div>
              <strong>{reportes.length}</strong>
              <span>en total</span>
            </div>
            <div>
              <strong>{hoy}</strong>
              <span>en las últimas 24 h</span>
            </div>
          </div>
        </WaveHeader>

        <div className={styles.body}>
          <div className={styles.chips} role="tablist" aria-label="Filtrar reportes">
            {(['Todos', ...CATEGORIAS] as Filtro[]).map((c) => (
              <button key={c} type="button" role="tab" aria-selected={filtro === c} className={`chip ${filtro === c ? 'chip-active' : ''}`} onClick={() => setFiltro(c)}>
                {c}
              </button>
            ))}
          </div>

          {errorReportes && <ErrorBanner mensaje={errorReportes} onReintentar={recargarReportes} ocupado={cargandoReportes} />}

          {cargandoReportes && reportes.length === 0 && (
            <div className={styles.skeletons} aria-label="Cargando reportes">
              {[0, 1, 2].map((i) => (
                <span key={i} style={{ '--i': i } as CSSProperties} />
              ))}
            </div>
          )}

          <ul className={styles.list}>
            {lista.map((r, i) => {
              const Icono = ICONO_CATEGORIA[r.categoria];
              return (
                <li key={r.id} className="enter-up" style={{ '--i': Math.min(i, 6) } as CSSProperties}>
                  <button type="button" className={styles.item} onClick={() => setSeleccion(r)}>
                    <span className={styles.icon}>
                      <Icono aria-hidden="true" />
                    </span>
                    <span className={styles.text}>
                      <span className={styles.row}>
                        <strong>{r.categoria}</strong>
                        <small>{fechaCorta(r.createdAt)}</small>
                      </span>
                      <span className={styles.desc}>{r.descripcion}</span>
                      <span className={styles.tags}>
                        <span>
                          <Thermometer aria-hidden="true" />
                          {r.temperaturaC.toFixed(1)} °C
                        </span>
                        <span>
                          <Mountain aria-hidden="true" />
                          {Math.round(r.elevacionM)} m
                        </span>
                      </span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
          {!cargandoReportes && !errorReportes && lista.length === 0 && (
            <p className={styles.empty}>{reportes.length === 0 ? 'Aún no hay reportes. Crea el primero desde el mapa.' : 'No hay reportes en esta categoría.'}</p>
          )}
        </div>

        <ReportSheet reporte={seleccion} onClose={() => setSeleccion(null)} />
      </IonContent>
    </IonPage>
  );
}
