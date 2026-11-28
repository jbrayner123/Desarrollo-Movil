import { useCallback, useEffect, useRef, useState } from 'react';
import { Motion } from '@capacitor/motion';
import type { PluginListenerHandle } from '@capacitor/core';
import type { Lectura } from '../types';

export const DURACION_SEGUNDOS = 3;

/**
 * Lectura del acelerometro con @capacitor/motion durante 3 segundos exactos.
 * Muestra los valores en vivo y al terminar guarda la ultima muestra valida
 * y detiene el listener con remove().
 */
export function useAcelerometro() {
  const [enVivo, setEnVivo] = useState<Lectura | null>(null);
  const [lectura, setLectura] = useState<Lectura | null>(null);
  const [restante, setRestante] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  const listener = useRef<PluginListenerHandle | null>(null);
  const ultima = useRef<Lectura | null>(null);
  const reloj = useRef<number | null>(null);

  const detener = useCallback(async () => {
    if (reloj.current) window.clearInterval(reloj.current);
    reloj.current = null;
    await listener.current?.remove();
    listener.current = null;
  }, []);

  // Si se sale de la pantalla a mitad de la medicion, se libera el sensor.
  useEffect(() => () => void detener(), [detener]);

  const capturar = useCallback(async () => {
    await detener();
    setError(null);
    setLectura(null);
    setEnVivo(null);
    ultima.current = null;

    // Algunos navegadores (iOS) piden permiso para los sensores de movimiento.
    // En Android no hace falta: si la respuesta no es "granted" igual se intenta escuchar,
    // y solo se muestra un error si en los 3 segundos no llega ningun dato.
    const sensor = window.DeviceMotionEvent as unknown as { requestPermission?: () => Promise<string> } | undefined;
    if (typeof sensor?.requestPermission === 'function') {
      try {
        await sensor.requestPermission();
      } catch {
        /* sin permiso explicito: se intenta de todas formas */
      }
    }

    try {
      listener.current = await Motion.addListener('accel', (evento) => {
        const a = evento.accelerationIncludingGravity;
        if (a && a.x !== null && a.y !== null && a.z !== null) {
          const muestra = { x: a.x, y: a.y, z: a.z };
          ultima.current = muestra;
          setEnVivo(muestra);
        }
      });
    } catch {
      setError('No se pudo acceder al acelerómetro de este dispositivo.');
      return;
    }

    const inicio = Date.now();
    setRestante(DURACION_SEGUNDOS);
    reloj.current = window.setInterval(async () => {
      const transcurrido = (Date.now() - inicio) / 1000;
      if (transcurrido >= DURACION_SEGUNDOS) {
        await detener();
        setRestante(null);
        if (ultima.current) setLectura(ultima.current);
        else setError('No llegaron datos del acelerómetro. Mueve el teléfono e intenta de nuevo.');
      } else {
        setRestante(DURACION_SEGUNDOS - Math.floor(transcurrido));
      }
    }, 100);
  }, [detener]);

  const limpiar = useCallback(() => {
    void detener();
    setLectura(null);
    setEnVivo(null);
    setRestante(null);
    setError(null);
  }, [detener]);

  return { enVivo, lectura, restante, midiendo: restante !== null, error, capturar, limpiar };
}
