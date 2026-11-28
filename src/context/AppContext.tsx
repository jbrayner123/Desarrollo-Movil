import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import type { Session } from '@supabase/supabase-js';
import { supabase } from '../lib/supabase';
import { listarReportes } from '../services/reportes';
import type { Reporte } from '../types';

interface Usuario {
  id: string;
  nombre: string;
  correo: string;
}

interface AppContextValue {
  /** true mientras se recupera la sesion guardada al abrir la app. */
  iniciando: boolean;
  usuario: Usuario | null;
  iniciarSesion: (correo: string, clave: string) => Promise<void>;
  /** Devuelve true si hay que confirmar el correo antes de entrar. */
  registrarse: (nombre: string, correo: string, clave: string) => Promise<boolean>;
  cerrarSesion: () => Promise<void>;
  reportes: Reporte[];
  cargandoReportes: boolean;
  errorReportes: string | null;
  recargarReportes: () => Promise<void>;
  agregarReporte: (reporte: Reporte) => void;
  /** Ultimo reporte guardado, para resaltarlo en el mapa. */
  ultimoId: string | null;
}

const AppContext = createContext<AppContextValue | null>(null);

/** Traduce los errores de Supabase Auth a mensajes claros. */
function mensajeAuth(mensaje: string): string {
  if (/invalid login/i.test(mensaje)) return 'Correo o contraseña incorrectos.';
  if (/email not confirmed/i.test(mensaje)) return 'Confirma tu correo antes de iniciar sesión.';
  if (/already registered/i.test(mensaje)) return 'Ya existe una cuenta con este correo.';
  if (/at least 6/i.test(mensaje)) return 'La contraseña debe tener al menos 6 caracteres.';
  if (/valid email|invalid format/i.test(mensaje)) return 'Escribe un correo válido.';
  if (/rate limit/i.test(mensaje)) return 'Demasiados intentos. Espera un momento e intenta de nuevo.';
  if (/fetch|network/i.test(mensaje)) return 'Sin conexión. Revisa tu internet e intenta de nuevo.';
  return 'No se pudo completar la operación. Intenta de nuevo.';
}

const aUsuario = (s: Session | null): Usuario | null =>
  s
    ? {
        id: s.user.id,
        nombre: (s.user.user_metadata?.nombre as string) || s.user.email?.split('@')[0] || 'Usuario',
        correo: s.user.email ?? ''
      }
    : null;

export function AppProvider({ children }: { children: ReactNode }) {
  const [sesion, setSesion] = useState<Session | null>(null);
  const [iniciando, setIniciando] = useState(true);
  const [reportes, setReportes] = useState<Reporte[]>([]);
  const [cargandoReportes, setCargandoReportes] = useState(false);
  const [errorReportes, setErrorReportes] = useState<string | null>(null);
  const [ultimoId, setUltimoId] = useState<string | null>(null);

  // Recupera la sesion guardada y escucha los cambios (inicio y cierre de sesion).
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSesion(data.session);
      setIniciando(false);
    });
    const { data } = supabase.auth.onAuthStateChange((_evento, nueva) => setSesion(nueva));
    return () => data.subscription.unsubscribe();
  }, []);

  const recargarReportes = useCallback(async () => {
    setCargandoReportes(true);
    setErrorReportes(null);
    try {
      setReportes(await listarReportes());
    } catch (e) {
      setErrorReportes(e instanceof Error ? e.message : 'No se pudieron cargar los reportes.');
    } finally {
      setCargandoReportes(false);
    }
  }, []);

  // Con sesion activa se cargan los reportes desde Supabase.
  const usuarioId = sesion?.user.id ?? null;
  useEffect(() => {
    if (usuarioId) recargarReportes();
    else setReportes([]);
  }, [usuarioId, recargarReportes]);

  const iniciarSesion = useCallback(async (correo: string, clave: string) => {
    const { error } = await supabase.auth.signInWithPassword({ email: correo.trim(), password: clave });
    if (error) throw new Error(mensajeAuth(error.message));
  }, []);

  const registrarse = useCallback(async (nombre: string, correo: string, clave: string) => {
    const { data, error } = await supabase.auth.signUp({
      email: correo.trim(),
      password: clave,
      options: { data: { nombre: nombre.trim() } }
    });
    if (error) throw new Error(mensajeAuth(error.message));
    // Sin sesion significa que Supabase pide confirmar el correo primero.
    return !data.session;
  }, []);

  const cerrarSesion = useCallback(async () => {
    await supabase.auth.signOut();
  }, []);

  const value = useMemo<AppContextValue>(
    () => ({
      iniciando,
      usuario: aUsuario(sesion),
      iniciarSesion,
      registrarse,
      cerrarSesion,
      reportes,
      cargandoReportes,
      errorReportes,
      recargarReportes,
      agregarReporte: (r) => {
        setReportes((lista) => [r, ...lista]);
        setUltimoId(r.id);
      },
      ultimoId
    }),
    [iniciando, sesion, iniciarSesion, registrarse, cerrarSesion, reportes, cargandoReportes, errorReportes, recargarReportes, ultimoId]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp debe usarse dentro de AppProvider');
  return ctx;
}
