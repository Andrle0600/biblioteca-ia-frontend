import { DanioResumen } from './danio.model';

export interface SancionResumen {
  id: number;
  fechaSancion: string;
  cumplida: boolean;
}

export interface Sancion {
  id: number;
  danio: DanioResumen;
  fechaSancion: string;
  cumplida: boolean;
}

export interface EstadoSancionUsuario {
  sancionado: boolean;
  cantidadPendientes: number;
}
