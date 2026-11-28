import type { Clima } from '../types';

// Consulta del clima actual y la elevacion en Open-Meteo (no requiere clave).
const BASE = 'https://api.open-meteo.com/v1';

export async function obtenerClima(lat: number, lng: number, signal?: AbortSignal): Promise<Clima> {
  const climaUrl = `${BASE}/forecast?latitude=${lat}&longitude=${lng}&current=temperature_2m,relative_humidity_2m`;
  const elevacionUrl = `${BASE}/elevation?latitude=${lat}&longitude=${lng}`;

  // Las dos peticiones van en paralelo.
  const [climaRes, elevacionRes] = await Promise.all([fetch(climaUrl, { signal }), fetch(elevacionUrl, { signal })]);
  if (!climaRes.ok || !elevacionRes.ok) {
    throw new Error('Open-Meteo no respondió. Revisa tu conexión e intenta de nuevo.');
  }

  const clima = await climaRes.json();
  const elevacion = await elevacionRes.json();

  return {
    temperaturaC: clima.current.temperature_2m,
    humedadPct: clima.current.relative_humidity_2m,
    elevacionM: elevacion.elevation[0]
  };
}
