import { useEffect, useState, type CSSProperties } from 'react';
import { IonContent, IonPage, useIonRouter } from '@ionic/react';
import { ArrowLeft, ArrowRight, Check, Droplets, LocateFixed, MapPin, Mountain, Save, Smartphone, Thermometer } from 'lucide-react';
import WaveHeader from '../components/WaveHeader';
import MetricCard from '../components/MetricCard';
import ErrorBanner from '../components/ErrorBanner';
import { ICONO_CATEGORIA } from '../components/categoria';
import { useApp } from '../context/AppContext';
import { useUbicacion } from '../hooks/useUbicacion';
import { DURACION_SEGUNDOS, useAcelerometro } from '../hooks/useAcelerometro';
import { guardarReporte } from '../services/reportes';
import { CATEGORIAS, type Categoria } from '../types';
import styles from './NewReport.module.scss';

type Paso = 1 | 2 | 3;
const PASOS = ['Ubicación', 'Movimiento', 'Hallazgo'];
const MIN_DESCRIPCION = 5;

/** Flujo de crear reporte en 3 pasos: ubicacion + clima, acelerometro y hallazgo. */
export default function NewReport() {
  const router = useIonRouter();
  const { agregarReporte } = useApp();
  const ubicacion = useUbicacion();
  const acelerometro = useAcelerometro();

  const [paso, setPaso] = useState<Paso>(1);
  const [direccion, setDireccion] = useState<'adelante' | 'atras'>('adelante');
  const [categoria, setCategoria] = useState<Categoria | null>(null);
  const [descripcion, setDescripcion] = useState('');
  const [guardando, setGuardando] = useState(false);
  const [errorGuardado, setErrorGuardado] = useState<string | null>(null);
  const [guardado, setGuardado] = useState(false);

  const { punto, clima } = ubicacion;
  const lectura = acelerometro.lectura;

  // Al abrir el flujo se pide la ubicacion automaticamente.
  useEffect(() => {
    ubicacion.ubicarme();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const irA = (nuevo: Paso) => {
    setDireccion(nuevo > paso ? 'adelante' : 'atras');
    setPaso(nuevo);
  };

  const volver = () => {
    if (paso > 1) irA((paso - 1) as Paso);
    else if (router.canGoBack()) router.goBack();
    else router.push('/app/mapa', 'root', 'replace');
  };

  // Validacion: solo se guarda con todos los datos completos.
  const datosCompletos = !!punto && !!clima && !!lectura && !!categoria && descripcion.trim().length >= MIN_DESCRIPCION;

  const limpiarFormulario = () => {
    ubicacion.limpiar();
    acelerometro.limpiar();
    setCategoria(null);
    setDescripcion('');
    setPaso(1);
  };

  const guardar = async () => {
    if (!datosCompletos || !punto || !clima || !lectura || !categoria) return;
    setGuardando(true);
    setErrorGuardado(null);
    try {
      const nuevo = await guardarReporte({
        categoria,
        descripcion: descripcion.trim(),
        latitud: punto.lat,
        longitud: punto.lng,
        accelX: lectura.x,
        accelY: lectura.y,
        accelZ: lectura.z,
        temperaturaC: clima.temperaturaC,
        humedadPct: clima.humedadPct,
        elevacionM: clima.elevacionM
      });
      // El marcador nuevo aparece en el mapa de inmediato.
      agregarReporte(nuevo);
      setGuardado(true);
      window.setTimeout(() => {
        limpiarFormulario();
        if (router.canGoBack()) router.goBack();
        else router.push('/app/mapa', 'root', 'replace');
        setGuardado(false);
      }, 1500);
    } catch (e) {
      setErrorGuardado(e instanceof Error ? e.message : 'No se pudo guardar el reporte.');
    } finally {
      setGuardando(false);
    }
  };

  const { midiendo, restante, enVivo } = acelerometro;
  const valores = midiendo ? enVivo : lectura ?? enVivo;
  const progreso = midiendo && restante !== null ? (DURACION_SEGUNDOS - restante + 1) / DURACION_SEGUNDOS : lectura ? 1 : 0;
  const puedeSeguir = paso === 1 ? !!punto && !!clima : paso === 2 ? !!lectura && !midiendo : datosCompletos;

  return (
    <IonPage>
      <IonContent>
        <WaveHeader>
          <div className={styles.topbar}>
            <button type="button" className={styles.back} onClick={volver} aria-label="Volver">
              <ArrowLeft />
            </button>
            <span className={styles.stepLabel}>Paso {paso} de 3</span>
          </div>
          <h1 className={styles.title}>Nuevo reporte</h1>
          <ol className={styles.stepper} aria-label={`Paso ${paso} de 3`}>
            {PASOS.map((nombre, i) => (
              <li key={nombre} className={i + 1 < paso ? styles.done : i + 1 === paso ? styles.current : ''}>
                <span className={styles.dot}>{i + 1 < paso ? <Check aria-hidden="true" /> : i + 1}</span>
                <em>{nombre}</em>
              </li>
            ))}
          </ol>
        </WaveHeader>

        <div className={styles.body} key={paso}>
          {paso === 1 && (
            <section className={`${styles.panel} ${direccion === 'atras' ? styles.fromLeft : ''}`}>
              <h2 className="enter-up">¿Dónde está el problema?</h2>
              <p className={`${styles.hint} enter-up`} style={{ '--i': 1 } as CSSProperties}>
                Ubícate en el punto exacto que necesita atención.
              </p>

              <div className={`${styles.coords} enter-up`} style={{ '--i': 2 } as CSSProperties}>
                <span className={`${styles.coordsIcon} ${ubicacion.ubicando ? styles.coordsSearching : ''}`}>
                  <MapPin aria-hidden="true" />
                </span>
                <div>
                  <small>Coordenadas</small>
                  {punto && !ubicacion.ubicando ? (
                    <strong key={`${punto.lat}`} className={styles.coordsValue}>
                      {punto.lat.toFixed(5)}, {punto.lng.toFixed(5)}
                    </strong>
                  ) : (
                    <strong className={styles.muted}>{ubicacion.ubicando ? 'Buscando señal GPS...' : 'Sin ubicación'}</strong>
                  )}
                </div>
              </div>

              {ubicacion.errorUbicacion ? (
                <ErrorBanner mensaje={ubicacion.errorUbicacion} onReintentar={ubicacion.ubicarme} ocupado={ubicacion.ubicando} />
              ) : (
                <button
                  type="button"
                  className="btn btn-outline btn-block enter-up"
                  style={{ '--i': 3 } as CSSProperties}
                  onClick={ubicacion.ubicarme}
                  disabled={ubicacion.ubicando}
                >
                  <LocateFixed aria-hidden="true" className={ubicacion.ubicando ? styles.spinning : undefined} />
                  {ubicacion.ubicando ? 'Ubicando...' : 'Ubicarme'}
                </button>
              )}

              <p className={`${styles.section} enter-up`} style={{ '--i': 4 } as CSSProperties}>
                Condiciones del punto
              </p>
              {ubicacion.errorClima ? (
                <ErrorBanner mensaje={ubicacion.errorClima} onReintentar={ubicacion.reintentarClima} ocupado={ubicacion.cargandoClima} />
              ) : (
                <div className={`${styles.metrics} enter-up`} style={{ '--i': 5 } as CSSProperties}>
                  <MetricCard Icon={Thermometer} label="Temperatura" value={clima ? clima.temperaturaC.toFixed(1) : ''} unit="°C" tone="peach" loading={!clima} />
                  <MetricCard Icon={Droplets} label="Humedad" value={clima ? String(Math.round(clima.humedadPct)) : ''} unit="%" tone="ink" loading={!clima} />
                  <MetricCard Icon={Mountain} label="Elevación" value={clima ? String(Math.round(clima.elevacionM)) : ''} unit="m" tone="light" loading={!clima} />
                </div>
              )}
            </section>
          )}

          {paso === 2 && (
            <section className={`${styles.panel} ${direccion === 'atras' ? styles.fromLeft : ''}`}>
              <h2 className="enter-up">Captura el movimiento</h2>
              <p className={`${styles.hint} enter-up`} style={{ '--i': 1 } as CSSProperties}>
                Sostén el teléfono sobre el punto. Mediremos el acelerómetro durante 3 segundos.
              </p>

              <div className={`${styles.capture} ${midiendo ? styles.captureLive : ''} enter-up`} style={{ '--i': 2 } as CSSProperties}>
                <svg className={styles.ring} viewBox="0 0 120 120" aria-hidden="true">
                  <circle cx="60" cy="60" r="54" className={styles.ringTrack} />
                  <circle
                    cx="60"
                    cy="60"
                    r="54"
                    className={styles.ringFill}
                    style={{ strokeDashoffset: 339.3 * (1 - progreso), transition: midiendo ? 'stroke-dashoffset 1s linear' : 'stroke-dashoffset 400ms ease' }}
                  />
                </svg>
                <button type="button" className={`${styles.captureBtn} ${lectura && !midiendo ? styles.captureDone : ''}`} onClick={acelerometro.capturar} disabled={midiendo}>
                  {midiendo ? (
                    <span className={styles.count} key={restante}>
                      {restante}
                    </span>
                  ) : lectura ? (
                    <>
                      <Check aria-hidden="true" className={styles.checkIn} />
                      <span>Listo</span>
                    </>
                  ) : (
                    <>
                      <Smartphone aria-hidden="true" />
                      <span>Capturar movimiento</span>
                    </>
                  )}
                </button>
              </div>

              <p className={`${styles.status} enter-up`} style={{ '--i': 3 } as CSSProperties}>
                {midiendo ? 'Midiendo... mueve el teléfono' : lectura ? 'Lectura guardada. Puedes repetirla tocando el círculo.' : 'Toca el círculo para empezar'}
              </p>

              {acelerometro.error && <ErrorBanner mensaje={acelerometro.error} onReintentar={acelerometro.capturar} />}

              <div className={`${styles.axes} enter-up`} style={{ '--i': 4 } as CSSProperties}>
                {(['x', 'y', 'z'] as const).map((eje) => (
                  <div key={eje} className={`${styles.axis} ${midiendo ? styles.axisLive : ''}`}>
                    <span>{eje.toUpperCase()}</span>
                    <strong>{valores ? valores[eje].toFixed(2) : '0.00'}</strong>
                    <small>m/s²</small>
                  </div>
                ))}
              </div>
            </section>
          )}

          {paso === 3 && (
            <section className={`${styles.panel} ${direccion === 'atras' ? styles.fromLeft : ''}`}>
              <h2 className="enter-up">¿Qué encontraste?</h2>
              <p className={`${styles.hint} enter-up`} style={{ '--i': 1 } as CSSProperties}>
                Elige una categoría y describe el hallazgo en pocas palabras.
              </p>

              <div className={`${styles.categories} enter-up`} style={{ '--i': 2 } as CSSProperties} role="radiogroup" aria-label="Categoría">
                {CATEGORIAS.map((c) => {
                  const Icono = ICONO_CATEGORIA[c];
                  return (
                    <button key={c} type="button" role="radio" aria-checked={categoria === c} className={`chip ${categoria === c ? 'chip-active' : ''}`} onClick={() => setCategoria(c)}>
                      <Icono aria-hidden="true" />
                      {c}
                    </button>
                  );
                })}
              </div>

              <label className={`${styles.textLabel} enter-up`} style={{ '--i': 3 } as CSSProperties} htmlFor="descripcion">
                Descripción
              </label>
              <textarea
                id="descripcion"
                className={`${styles.textarea} enter-up`}
                style={{ '--i': 4 } as CSSProperties}
                value={descripcion}
                onChange={(e) => setDescripcion(e.target.value)}
                maxLength={160}
                rows={3}
                placeholder="Ejemplo: luminaria apagada junto a la biblioteca."
              />
              <p className={styles.counter}>{descripcion.length}/160</p>

              <div className={`${styles.summary} enter-up`} style={{ '--i': 5 } as CSSProperties}>
                <span className={punto ? '' : styles.missing}>
                  <MapPin aria-hidden="true" />
                  {punto ? `${punto.lat.toFixed(4)}, ${punto.lng.toFixed(4)}` : 'Falta ubicación'}
                </span>
                <span className={clima ? '' : styles.missing}>
                  <Thermometer aria-hidden="true" />
                  {clima ? `${clima.temperaturaC.toFixed(1)} °C` : 'Falta clima'}
                </span>
                <span className={lectura ? '' : styles.missing}>
                  <Smartphone aria-hidden="true" />
                  {lectura ? `X ${lectura.x.toFixed(1)} · Y ${lectura.y.toFixed(1)} · Z ${lectura.z.toFixed(1)}` : 'Falta movimiento'}
                </span>
              </div>

              {errorGuardado && (
                <div className={styles.saveError}>
                  <ErrorBanner mensaje={errorGuardado} onReintentar={guardar} ocupado={guardando} />
                </div>
              )}
            </section>
          )}
        </div>
      </IonContent>

      <div className={styles.footer}>
        {paso < 3 ? (
          <button type="button" className="btn btn-ink btn-block" disabled={!puedeSeguir} onClick={() => irA((paso + 1) as Paso)}>
            Siguiente
            <ArrowRight aria-hidden="true" />
          </button>
        ) : (
          <button type="button" className="btn btn-peach btn-block" disabled={!datosCompletos || guardando} onClick={guardar}>
            {guardando ? <span className={styles.spinner} aria-label="Guardando" /> : <Save aria-hidden="true" />}
            {guardando ? 'Guardando...' : 'Guardar reporte'}
          </button>
        )}
      </div>

      {guardado && (
        <div className={styles.success} role="status">
          <span className={styles.successIcon}>
            <svg viewBox="0 0 52 52" aria-hidden="true">
              <path d="M14 27 l8 8 l16 -18" />
            </svg>
          </span>
          <strong>Reporte guardado</strong>
          <p>Ya aparece en el mapa del campus.</p>
        </div>
      )}
    </IonPage>
  );
}
