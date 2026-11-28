export type Categoria = 'Obstáculo' | 'Infraestructura' | 'Otro';

export const CATEGORIAS: Categoria[] = ['Obstáculo', 'Infraestructura', 'Otro'];

export interface Reporte {
  id: string;
  createdAt: string;
  userId: string;
  categoria: Categoria;
  descripcion: string;
  latitud: number;
  longitud: number;
  accelX: number;
  accelY: number;
  accelZ: number;
  temperaturaC: number;
  humedadPct: number;
  elevacionM: number;
}

export interface Lectura {
  x: number;
  y: number;
  z: number;
}

export interface Clima {
  temperaturaC: number;
  humedadPct: number;
  elevacionM: number;
}
