import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { MapContainer, Marker, TileLayer, useMap } from 'react-leaflet';
import { divIcon } from 'leaflet';
import 'leaflet/dist/leaflet.css';
import type { Reporte } from '../types';
import { ICONO_CATEGORIA } from './categoria';
import styles from './CampusMap.module.scss';

interface CampusMapProps {
  centro: { lat: number; lng: number };
  reportes: Reporte[];
  ubicacion: { lat: number; lng: number } | null;
  seleccionado: string | null;
  resaltado: string | null;
  onSeleccionar: (r: Reporte) => void;
  /** Cambia cuando hay que volar a la ubicacion del usuario. */
  enfocar: number;
}

/** Marcador en forma de gota con el icono de la categoria. `orden` escalona su caida. */
function icono(r: Reporte, activo: boolean, nuevo: boolean, orden: number) {
  const Icono = ICONO_CATEGORIA[r.categoria];
  const html = renderToStaticMarkup(
    <span className={styles.drop} style={{ '--i': Math.min(orden, 10) } as CSSProperties}>
      <span className={`${styles.pin} ${activo ? styles.pinActive : ''} ${nuevo ? styles.pinNew : ''}`}>
        <span className={styles.pinInner}>
          <Icono size={17} strokeWidth={2.2} />
        </span>
      </span>
    </span>
  );
  return divIcon({ className: '', html, iconSize: [42, 52], iconAnchor: [21, 50] });
}

const YO = divIcon({ className: '', html: `<span class="${styles.me}"><span></span></span>`, iconSize: [30, 30], iconAnchor: [15, 15] });

/** Ajusta el tamano cuando cambia el contenedor y vuela hasta la ubicacion del usuario. */
function Controlador({ ubicacion, enfocar }: { ubicacion: CampusMapProps['ubicacion']; enfocar: number }) {
  const map = useMap();

  useEffect(() => {
    const observador = new ResizeObserver(() => map.invalidateSize({ animate: false }));
    observador.observe(map.getContainer());
    return () => observador.disconnect();
  }, [map]);

  useEffect(() => {
    if (ubicacion && enfocar > 0) map.flyTo([ubicacion.lat, ubicacion.lng], 18, { duration: 1.1, easeLinearity: 0.2 });
  }, [map, ubicacion, enfocar]);

  return null;
}

/**
 * Teselas de Esri World Street Map: no requieren clave y permiten el uso desde apps.
 * (Los servidores publicos de OpenStreetMap bloquean las peticiones de aplicaciones moviles.)
 */
const TESELAS = 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}';

/** Tiempo maximo que se muestra la capa de carga aunque falten teselas. */
const ESPERA_MAXIMA_MS = 6000;

/** Mapa del campus con Leaflet; las teselas van en escala de grises para mantener el contraste de la app. */
export default function CampusMap({ centro, reportes, ubicacion, seleccionado, resaltado, onSeleccionar, enfocar }: CampusMapProps) {
  // Capa de carga que se desvanece cuando llegan las teselas (o tras la espera maxima).
  const [listo, setListo] = useState(false);
  const [fallos, setFallos] = useState(0);
  const [intento, setIntento] = useState(0);
  const cargadas = useRef(0);

  useEffect(() => {
    const id = window.setTimeout(() => setListo(true), ESPERA_MAXIMA_MS);
    return () => window.clearTimeout(id);
  }, [intento]);

  // Si fallaron teselas y ninguna cargo, se ofrece reintentar.
  const sinConexion = listo && fallos > 0 && cargadas.current === 0;
  const reintentar = () => {
    cargadas.current = 0;
    setFallos(0);
    setListo(false);
    setIntento((n) => n + 1);
  };

  return (
    <div className={styles.wrap}>
      {/* La aparicion suave va en un contenedor propio: Leaflet no actualiza la clase del mapa despues de crearlo. */}
      <div className={`${styles.fade} ${listo ? styles.fadeReady : ''}`}>
      <MapContainer
        center={[centro.lat, centro.lng]}
        zoom={17}
        maxZoom={19}
        zoomControl={false}
        className={styles.map}
        zoomAnimation
        fadeAnimation
        markerZoomAnimation
      >
        <TileLayer
          key={intento}
          attribution="Mapa &copy; Esri"
          url={TESELAS}
          className={styles.tiles}
          maxZoom={19}
          maxNativeZoom={19}
          // Conserva teselas alrededor de la vista para que no aparezcan huecos al moverse.
          keepBuffer={6}
          updateWhenZooming={false}
          eventHandlers={{
            tileload: () => {
              cargadas.current += 1;
              if (cargadas.current >= 4) setListo(true);
            },
            tileerror: () => setFallos((n) => n + 1),
            load: () => setListo(true)
          }}
        />
        {listo &&
          reportes.map((r, i) => (
            <Marker
              key={r.id}
              position={[r.latitud, r.longitud]}
              icon={icono(r, r.id === seleccionado, r.id === resaltado, i)}
              eventHandlers={{ click: () => onSeleccionar(r) }}
            />
          ))}
        {ubicacion && <Marker position={[ubicacion.lat, ubicacion.lng]} icon={YO} zIndexOffset={1000} />}
        <Controlador ubicacion={ubicacion} enfocar={enfocar} />
      </MapContainer>
      </div>

      <div className={`${styles.loading} ${listo ? styles.loadingDone : ''}`} aria-hidden={listo}>
        <span className={styles.loadingPin} />
        <p>Cargando mapa del campus</p>
      </div>

      {sinConexion && (
        <div className={styles.offline} role="alert">
          <p>No se pudo cargar el mapa. Revisa tu conexión.</p>
          <button type="button" onClick={reintentar}>
            Reintentar
          </button>
        </div>
      )}
    </div>
  );
}
