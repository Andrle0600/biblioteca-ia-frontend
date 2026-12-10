import { DevolucionEnReserva } from './devolucion.model';
import { Ejemplar } from './ejemplar.model';
import { Usuario, UsuarioResumen } from './usuario.model';

export type UsuarioEnReserva = UsuarioResumen & Partial<Pick<Usuario, 'enabled' | 'roles' | 'reservas'>>;

export interface CrearReservaParams {
  usuarioId: number;
  ejemplarId: number;
  /** Fecha de recojo en formato ISO YYYY-MM-DD */
  fechaRecojo: string;
}

export interface ReservaResumen {
  id: number;
  user: UsuarioEnReserva;
  ejemplar: Ejemplar;
  fechaReserva: string;
  fechaEntrega: string | null;
  estado: EstadoReserva;
}

export interface Reserva {
  id: number;
  user: UsuarioEnReserva;
  ejemplar: Ejemplar;

  fechaReserva: string;
  fechaEntrega?: string | null;
  devolucion?: DevolucionEnReserva | null;

  /** @deprecated Campo del modelo v2 eliminado en backend v3; mantener hasta adaptar la UI. */
  fechaEstimadaDevolucion?: string;
  /** @deprecated Campo del modelo v2 reemplazado por `devolucion.fechaDevolucion`; mantener hasta adaptar la UI. */
  fechaRealDevolucion?: string | null;

  estado: EstadoReserva;
}

export enum EstadoReserva {
  PENDIENTE = 'PENDIENTE',
  ENTREGADO = 'ENTREGADO',
  DEVUELTO = 'DEVUELTO',
  CON_RETRASO = 'CON_RETRASO',
  CANCELADO = 'CANCELADO',
  /** @deprecated Valor legacy del modelo v2; usar ENTREGADO. */
  ACTIVA = 'ACTIVA',
  /** @deprecated Valor legacy del modelo v2; usar DEVUELTO. */
  DEVUELTA = 'DEVUELTA'
}
