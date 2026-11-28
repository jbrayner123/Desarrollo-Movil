import { useCallback, useEffect, useRef, useState } from 'react';
import { Geolocation } from '@capacitor/geolocation';
import { obtenerClima } from '../services/openMeteo';
import type { Clima } from '../types';

export interface Punto {
  lat: number;
  lng: number;
}

/**
 * Ubicacion del dispositivo (@capacitor/geolocation) y clima del punto (Open-Meteo).
 * Cada vez que se llama a ubicarme() se pide la posicion y se consulta el clima de nuevo.
 */
export function useUbicacion() {
  const [punto, setPunto] = useState<Punto | null>(null);
  const [clima, setClima] = useState<Clima | null>(null);
  const [ubicando, setUbicando] = useState(false);
  const [cargandoClima, setCargandoClima] = useState(false);
  const [errorUbicacion, setErrorUbicacion] = useState<string | null>(null);
  const [errorClima, setErrorClima] = useState<string | null>(null);
  const peticion = useRef<AbortController | null>(null);

  // Cancela la consulta pendiente si se sale de la pantalla.
  useEffect(() => () => peticion.current?.abort(), []);

  const consultarClima = useCallback(async (p: Punto) => {
    peticion.current?.abort();
    const controller = new AbortController();
    peticion.current = controller;
    setCargandoClima(true);
    setErrorClima(null);
    setClima(null);
    try {
      setClima(await obtenerClima(p.lat, p.lng, controller.signal));
    } catch (e) {
      if (!controller.signal.aborted) setErrorClima(e instanceof Error ? e.message : 'No se pudo consultar el clima.');
    } finally {
      if (!controller.signal.aborted) setCargandoClima(false);
    }
  }, []);

  const ubicarme = useCallback(async (): Promise<Punto | null> => {
    setUbicando(true);
    setErrorUbicacion(null);
    try {
      // Pedir permiso si aun no se tiene (en el navegador lo pide al leer la posicion).
      try {
        const permiso = await Geolocation.checkPermissions();
        if (permiso.location !== 'granted') {
          const respuesta = await Geolocation.requestPermissions();
          if (respuesta.location === 'denied') throw new Error('denegado');
        }
      } catch (e) {
        if (e instanceof Error && e.message === 'denegado') throw e;
      }

      const pos = await Geolocation.getCurrentPosition({ enableHighAccuracy: true, timeout: 15000 });
      const nuevo = { lat: pos.coords.latitude, lng: pos.coords.longitude };
      setPunto(nuevo);
      consultarClima(nuevo);
      return nuevo;
    } catch (e) {
      const denegado = e instanceof Error && (e.message === 'denegado' || /denied|permission/i.test(e.message));
      setErrorUbicacion(
        denegado
          ? 'Necesitamos permiso de ubicación para registrar el reporte. Actívalo en los ajustes del teléfono.'
          : 'No pudimos obtener tu ubicación. Activa el GPS e intenta de nuevo.'
      );
      return null;
    } finally {
      setUbicando(false);
    }
  }, [consultarClima]);

  const reintentarClima = useCallback(() => {
    if (punto) consultarClima(punto);
  }, [punto, consultarClima]);

  const limpiar = useCallback(() => {
    setPunto(null);
    setClima(null);
    setErrorUbicacion(null);
    setErrorClima(null);
  }, []);

  return { punto, clima, ubicando, cargandoClima, errorUbicacion, errorClima, ubicarme, reintentarClima, limpiar };
}
