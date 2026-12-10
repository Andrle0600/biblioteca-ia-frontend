import { DevolucionEnReserva } from './devolucion.model';
import { EstadoReserva } from './reserva.model';

export interface Rol {
  id: number;
  name: string;
}

export interface ReservaDeUsuario {
  id: number;
  fechaReserva: string;
  fechaEntrega: string | null;
  estado: EstadoReserva;
  devolucion: DevolucionEnReserva | null;
}

export interface UsuarioResumen {
  id: number;
  username: string;
  dni: string;
  telefono: string;
  nombres: string;
  apellidos: string;
  direccion?: string | null;
  fechaNacimiento?: string | null;
  genero?: string | null;
}

export interface Usuario {
  id: number;
  username: string;
  nombres: string;
  apellidos: string;
  dni: string;
  telefono: string;
  direccion?: string;
  genero?: string;
  fechaNacimiento?: string;
  enabled: boolean;
  roles?: Rol[];
  reservas?: ReservaDeUsuario[];
}

export interface AptitudReserva {
  apto: boolean;
}
