import { Component, OnInit } from '@angular/core';
import { UsuariosService } from '@app/services/usuarios.service';
import { EjemplaresService } from '@app/services/ejemplares.service';
import { ReservasService } from '@app/services/reservas.service';
import { Usuario } from '@app/models/usuario.model';
import { Ejemplar } from '@app/models/ejemplar.model';
import { EstadoReserva, Reserva } from '@app/models/reserva.model';
import { CommonModule } from '@angular/common';

const DIAS_DEVOLUCION_ESTIMADA = 7;
const ESTADOS_EXCLUIDOS: ReadonlySet<EstadoReserva> = new Set([
  EstadoReserva.CANCELADO,
  EstadoReserva.DEVUELTO,
  EstadoReserva.DEVUELTA
]);

@Component({
  selector: 'app-dashboard',
  imports: [CommonModule],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.scss'
})
export class DashboardComponent implements OnInit {
  usuarios: Usuario[] = [];
  ejemplares: Ejemplar[] = [];
  reservasPendientes: Reserva[] = [];
  reservasAtrasadas: Reserva[] = [];
  cargandoAtrasadas = true;
  prestamosActivos: Reserva[] = [];

  constructor(
    private usuariosService: UsuariosService,
    private ejemplarresService: EjemplaresService,
    private reservasService: ReservasService
  ) { }

  ngOnInit(): void {
    this.cargarUsuarios();
    this.cargarEjemplares();
    this.cargarReservasAtrasadas();
    this.cargarReservasPendientes();
    this.cargarPrestamosActivos();
  }

  cargarPrestamosActivos(): void {
    this.reservasService.getReservas().subscribe({
      next: (data) => {
        this.prestamosActivos = data
          .filter(r => !ESTADOS_EXCLUIDOS.has(r.estado))
          .sort((a, b) => {
            const diff = new Date(b.fechaReserva).getTime() - new Date(a.fechaReserva).getTime();
            return diff !== 0 ? diff : (b.id - a.id);
          });
      },
      error: (err) => {
        console.error('Error al cargar préstamos activos', err);
        this.prestamosActivos = [];
      }
    });
  }

  fechaEstimadaDevolucion(reserva: Reserva): Date | null {
    const fechaBase = reserva.fechaEntrega ?? reserva.fechaReserva;
    if (!fechaBase) {
      return reserva.fechaEstimadaDevolucion ? this.parsearFechaLocal(reserva.fechaEstimadaDevolucion) : null;
    }
    const fecha = this.parsearFechaLocal(fechaBase);
    if (!fecha) {
      return null;
    }
    fecha.setDate(fecha.getDate() + DIAS_DEVOLUCION_ESTIMADA);
    return fecha;
  }

  fechaRealDevolucion(reserva: Reserva): string | null {
    return reserva.devolucion?.fechaDevolucion ?? reserva.fechaRealDevolucion ?? null;
  }

  claseEstadoReserva(estado: EstadoReserva): string {
    switch (estado) {
      case EstadoReserva.PENDIENTE:
        return 'bg-warning-subtle text-warning-emphasis border-warning-subtle';
      case EstadoReserva.ENTREGADO:
      case EstadoReserva.ACTIVA:
        return 'bg-primary-subtle text-primary border-primary-subtle';
      case EstadoReserva.CON_RETRASO:
        return 'bg-danger-subtle text-danger border-danger-subtle';
      case EstadoReserva.DEVUELTO:
      case EstadoReserva.DEVUELTA:
        return 'bg-success-subtle text-success border-success-subtle';
      case EstadoReserva.CANCELADO:
      default:
        return 'bg-secondary-subtle text-secondary border-secondary-subtle';
    }
  }

  textoEstadoReserva(estado: EstadoReserva): string {
    switch (estado) {
      case EstadoReserva.PENDIENTE:
        return 'Pendiente';
      case EstadoReserva.ENTREGADO:
      case EstadoReserva.ACTIVA:
        return 'Entregado';
      case EstadoReserva.CON_RETRASO:
        return 'Con retraso';
      case EstadoReserva.DEVUELTO:
      case EstadoReserva.DEVUELTA:
        return 'Devuelto';
      case EstadoReserva.CANCELADO:
        return 'Cancelado';
      default:
        return estado;
    }
  }

  private parsearFechaLocal(valor: string): Date | null {
    const normalizado = /^\d{4}-\d{2}-\d{2}$/.test(valor) ? `${valor}T00:00:00` : valor;
    const fecha = new Date(normalizado);
    return Number.isNaN(fecha.getTime()) ? null : fecha;
  }

  cargarReservasPendientes(): void {
    this.reservasService.getReservasPendientes().subscribe({
      next: (data) => this.reservasPendientes = data,
      error: (err) => console.error('Error al cargar reservas pendientes', err)
    });
  }

  cargarReservasAtrasadas(): void {
    this.cargandoAtrasadas = true;
    this.reservasService.getReservasAtrasadas().subscribe({
      next: (data) => {
        this.reservasAtrasadas = data;
        this.cargandoAtrasadas = false;
      },
      error: (err) => {
        console.error('Error al cargar reservas atrasadas', err);
        this.reservasAtrasadas = [];
        this.cargandoAtrasadas = false;
      }
    });
  }

  cargarUsuarios(): void {
    this.usuariosService.getUsuarios().subscribe({
      next: (data) => this.usuarios = data,
      error: (err) => console.error('Error al cargar usuarios', err)
    });
  }

  cargarEjemplares(): void {
    this.ejemplarresService.getEjemplares().subscribe({
      next: (data) => this.ejemplares = data,
      error: (err) => console.error('Error al cargar ejemplares', err)
    });
  }
}
