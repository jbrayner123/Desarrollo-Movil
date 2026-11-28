import { Building2, CircleDot, Construction, type LucideIcon } from 'lucide-react';
import type { Categoria } from '../types';

export const ICONO_CATEGORIA: Record<Categoria, LucideIcon> = {
  Obstáculo: Construction,
  Infraestructura: Building2,
  Otro: CircleDot
};

/** "Hace 2 h", "Ayer", o la fecha corta. */
export function fechaCorta(iso: string): string {
  const d = new Date(iso);
  const horas = Math.round((Date.now() - d.getTime()) / 3_600_000);
  if (horas < 1) return 'Hace un momento';
  if (horas < 24) return `Hace ${horas} h`;
  if (horas < 48) return 'Ayer';
  return d.toLocaleDateString('es-CO', { day: 'numeric', month: 'short' });
}

/** "28 nov 2026, 3:40 p. m." */
export const fechaLarga = (iso: string): string =>
  new Date(iso).toLocaleString('es-CO', { day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit' });
