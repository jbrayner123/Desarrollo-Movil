import { supabase } from '../lib/supabase';
import type { Categoria, Reporte } from '../types';

// Fila tal como viene de la tabla "reportes" de Supabase.
interface ReporteFila {
  id: string;
  created_at: string;
  user_id: string;
  categoria: Categoria;
  descripcion: string;
  latitud: number;
  longitud: number;
  accel_x: number;
  accel_y: number;
  accel_z: number;
  temperatura_c: number;
  humedad_pct: number;
  elevacion_m: number;
}

const aReporte = (f: ReporteFila): Reporte => ({
  id: f.id,
  createdAt: f.created_at,
  userId: f.user_id,
  categoria: f.categoria,
  descripcion: f.descripcion,
  latitud: f.latitud,
  longitud: f.longitud,
  accelX: f.accel_x,
  accelY: f.accel_y,
  accelZ: f.accel_z,
  temperaturaC: f.temperatura_c,
  humedadPct: f.humedad_pct,
  elevacionM: f.elevacion_m
});

export async function listarReportes(): Promise<Reporte[]> {
  const { data, error } = await supabase.from('reportes').select('*').order('created_at', { ascending: false });
  if (error) throw new Error('No se pudieron cargar los reportes.');
  return (data as ReporteFila[]).map(aReporte);
}

export type NuevoReporte = Omit<Reporte, 'id' | 'createdAt' | 'userId'>;

export async function guardarReporte(r: NuevoReporte): Promise<Reporte> {
  const { data, error } = await supabase
    .from('reportes')
    .insert({
      categoria: r.categoria,
      descripcion: r.descripcion,
      latitud: r.latitud,
      longitud: r.longitud,
      accel_x: r.accelX,
      accel_y: r.accelY,
      accel_z: r.accelZ,
      temperatura_c: r.temperaturaC,
      humedad_pct: r.humedadPct,
      elevacion_m: r.elevacionM
    })
    .select()
    .single();
  if (error) throw new Error('No se pudo guardar el reporte. Revisa tu conexión e intenta de nuevo.');
  return aReporte(data as ReporteFila);
}
