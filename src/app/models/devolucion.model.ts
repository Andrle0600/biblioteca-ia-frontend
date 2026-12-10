import { DanioEnDevolucion } from './danio.model';
import { ReservaResumen } from './reserva.model';

export interface DevolucionRequest {
  conforme: boolean;
  descripcionDanio?: string | null;
  grave?: boolean;
}

export interface DevolucionEnReserva {
  id: number;
  fechaDevolucion: string | null;
  conforme: boolean | null;
  danio: DanioEnDevolucion | null;
}

export interface DevolucionResumen {
  id: number;
  reserva: ReservaResumen;
  fechaDevolucion: string | null;
  conforme: boolean | null;
}

export interface Devolucion {
  id: number;
  reserva: ReservaResumen;
  fechaDevolucion: string | null;
  conforme: boolean | null;
  danio: DanioEnDevolucion | null;
}
