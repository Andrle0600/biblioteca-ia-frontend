import { ReferenciaId } from './common.model';
import { Libro, LibroResumen } from './libro.model';

export interface UbicacionResumen {
  id: number;
  estante: string;
  posicion: string;
}

export interface UbicacionRequest {
  id?: number | null;
  estante: string;
  posicion: string;
}

export interface EjemplarEnUbicacion {
  id: number;
  codigoEjemplar: string;
  estado: EstadoEjemplar;
  libro: LibroResumen | null;
}

export interface Ubicacion {
  id: number;
  estante: string;
  posicion: string;
  ejemplares?: EjemplarEnUbicacion[];
}

export interface EjemplarRequest {
  id?: number | null;
  codigoEjemplar: string;
  estado?: EstadoEjemplar;
  libro?: ReferenciaId | null;
  ubicacion?: ReferenciaId | null;
}

export interface Ejemplar {
  id?: number;
  codigoEjemplar: string;
  estado: EstadoEjemplar;
  ubicacion?: Ubicacion | UbicacionResumen | null;
  ubicacionId?: number | null;
  libroId?: number | null;
  libro?: Libro | LibroResumen;
}

export enum EstadoEjemplar {
  DISPONIBLE = 'DISPONIBLE',
  RESERVADO = 'RESERVADO',
  PRESTADO = 'PRESTADO',
  EN_REPARACION = 'EN_REPARACION'
}
