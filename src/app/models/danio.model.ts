import { DevolucionResumen } from './devolucion.model';
import { SancionResumen } from './sancion.model';

export interface DanioEnDevolucion {
  id: number;
  descripcion: string;
  grave: boolean;
  sancion: SancionResumen | null;
}

export interface DanioResumen {
  id: number;
  devolucion: DevolucionResumen;
  descripcion: string;
  grave: boolean;
}

export interface Danio {
  id: number;
  devolucion: DevolucionResumen;
  descripcion: string;
  grave: boolean;
  sancion: SancionResumen | null;
}
