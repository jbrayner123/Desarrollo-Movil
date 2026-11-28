import { useMemo, useState } from 'react';
import { IonContent, IonPage, useIonRouter } from '@ionic/react';
import { Droplets, LocateFixed, Mountain, Plus, Thermometer, X } from 'lucide-react';
import WaveHeader from '../components/WaveHeader';
import CampusMap from '../components/CampusMap';
import ReportSheet from '../components/ReportSheet';
import ErrorBanner from '../components/ErrorBanner';
import { ICONO_CATEGORIA } from '../components/categoria';
import { useApp } from '../context/AppContext';
import { useUbicacion } from '../hooks/useUbicacion';
import { CATEGORIAS, type Categoria, type Reporte } from '../types';
import styles from './MapPage.module.scss';

type Filtro = 'Todos' | Categoria;

/** Centro del campus de la UAO, en Cali: vista inicial del mapa. */
const CAMPUS_CENTRO = { lat: 3.3536, lng: -76.5227 };

/** Pantalla principal: mapa del campus con los reportes guardados en Supabase. */
export default function MapPage() {
  const router = useIonRouter();
  const { usuario, reportes, cargandoReportes, errorReportes, recargarReportes, ultimoId } = useApp();
  const { punto, clima, ubicando, cargandoClima, errorUbicacion, errorClima, ubicarme, reintentarClima } = useUbicacion();
  const [filtro, setFiltro] = useState<Filtro>('Todos');
  const [seleccion, setSeleccion] = useState<Reporte | null>(null);
  const [enfocar, setEnfocar] = useState(0);
  const [verClima, setVerClima] = useState(true);

  const visibles = useMemo(() => (filtro === 'Todos' ? reportes : reportes.filter((r) => r.categoria === filtro)), [reportes, filtro]);

  // Pide la ubicacion real, centra el mapa y consulta el clima del punto.
  const alUbicarme = async () => {
    const nuevo = await ubicarme();
    if (nuevo) {
      setEnfocar((n) => n + 1);
      setVerClima(true);
    }
  };

  const nombre = usuario?.nombre.split(' ')[0] ?? '';
  const error = errorUbicacion ?? errorReportes ?? (verClima ? errorClima : null);
  const reintentar = errorUbicacion ? alUbicarme : errorReportes ? recargarReportes : reintentarClima;

  return (
    <IonPage>
      <IonContent scrollY={false}>
        <div className={styles.screen}>
          <div className={styles.headerLayer}>
            <WaveHeader>
              <p className={styles.hello}>Hola, {nombre}</p>
              <h1 className={styles.title}>Mapa del campus</h1>
              <div className={styles.chips} role="tablist" aria-label="Filtrar reportes">
                {(['Todos', ...CATEGORIAS] as Filtro[]).map((c) => {
                  const Icono = c === 'Todos' ? null : ICONO_CATEGORIA[c];
                  return (
                    <button
                      key={c}
                      type="button"
                      role="tab"
                      aria-selected={filtro === c}
                      className={`chip chip-on-ink ${filtro === c ? 'chip-active' : ''}`}
                      onClick={() => setFiltro(c)}
                    >
                      {Icono && <Icono aria-hidden="true" />}
                      {c}
                    </button>
                  );
                })}
              </div>
            </WaveHeader>
          </div>

          <div className={styles.mapLayer}>
            <CampusMap
              centro={CAMPUS_CENTRO}
              reportes={visibles}
              ubicacion={punto}
              seleccionado={seleccion?.id ?? null}
              resaltado={ultimoId}
              onSeleccionar={setSeleccion}
              enfocar={enfocar}
            />
          </div>

          <div className={styles.counter} key={visibles.length}>
            {cargandoReportes ? 'Cargando...' : (
              <>
                <strong>{visibles.length}</strong> {visibles.length === 1 ? 'reporte' : 'reportes'}
              </>
            )}
          </div>

          <div className={styles.bottomStack}>
            {error && <ErrorBanner mensaje={error} onReintentar={reintentar} ocupado={ubicando || cargandoReportes || cargandoClima} />}

            {punto && verClima && !errorClima && (
              <div className={styles.weather} role="status">
                <span>
                  <Thermometer aria-hidden="true" />
                  {clima ? `${clima.temperaturaC.toFixed(1)} °C` : '...'}
                </span>
                <span>
                  <Droplets aria-hidden="true" />
                  {clima ? `${Math.round(clima.humedadPct)} %` : '...'}
                </span>
                <span>
                  <Mountain aria-hidden="true" />
                  {clima ? `${Math.round(clima.elevacionM)} m` : '...'}
                </span>
                <button type="button" onClick={() => setVerClima(false)} aria-label="Ocultar clima">
                  <X />
                </button>
              </div>
            )}

            <div className={styles.actions}>
              <button type="button" className={`btn btn-outline ${styles.locate}`} onClick={alUbicarme} disabled={ubicando}>
                <LocateFixed aria-hidden="true" className={ubicando ? styles.spinning : undefined} />
                {ubicando ? 'Ubicando...' : 'Ubicarme'}
              </button>

              <button type="button" className={styles.fab} onClick={() => router.push('/reportar', 'forward')} aria-label="Crear reporte">
                <Plus aria-hidden="true" />
              </button>
            </div>
          </div>

          <ReportSheet reporte={seleccion} onClose={() => setSeleccion(null)} />
        </div>
      </IonContent>
    </IonPage>
  );
}
