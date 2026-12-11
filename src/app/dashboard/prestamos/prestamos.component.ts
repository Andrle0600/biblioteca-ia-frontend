import { Component, DestroyRef, OnInit, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { ReservasService } from '@app/services/reservas.service';
import { DevolucionesService } from '@app/services/devoluciones.service';
import { EstadoReserva, Reserva } from '@app/models/reserva.model';
import { Devolucion } from '@app/models/devolucion.model';

export type VistaPrestamos = 'reservas' | 'devoluciones';

@Component({
  selector: 'app-prestamos',
  imports: [CommonModule, FormsModule],
  templateUrl: './prestamos.component.html',
  styleUrl: './prestamos.component.scss'
})
export class PrestamosComponent implements OnInit {
  /** Vista seleccionada desde el dropdown "Prestamos" de la navbar (?vista=...). */
  vista: VistaPrestamos = 'reservas';

  private readonly route = inject(ActivatedRoute);
  private readonly destroyRef = inject(DestroyRef);

  reservas: Reserva[] = [];
  codigoReserva = '';
  private todasReservas: Reserva[] = [];

  devoluciones: Devolucion[] = [];
  codigoDevolucion = '';
  private todasDevoluciones: Devolucion[] = [];

  constructor(
    private reservasService: ReservasService,
    private devolucionesService: DevolucionesService
  ) { }

  ngOnInit(): void {
    this.route.queryParamMap
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(params => {
        this.vista = params.get('vista') === 'devoluciones' ? 'devoluciones' : 'reservas';
      });

    this.cargarReservas();
    this.cargarDevoluciones();
  }

  cargarReservas(): void {
    this.reservasService.getReservas().subscribe({
      next: (data) => {
        this.todasReservas = data;
        this.filtrarReservas();
      },
      error: (err) => {
        console.error('Error al cargar reservas', err);
        this.todasReservas = [];
        this.reservas = [];
      }
    });
  }

  cargarDevoluciones(): void {
    this.devolucionesService.getDevoluciones().subscribe({
      next: (data) => {
        this.todasDevoluciones = data;
        this.filtrarDevoluciones();
      },
      error: (err) => {
        console.error('Error al cargar devoluciones', err);
        this.todasDevoluciones = [];
        this.devoluciones = [];
      }
    });
  }

  filtrarReservas(): void {
    const codigo = this.codigoReserva.trim().toLowerCase();
    this.reservas = codigo
      ? this.todasReservas.filter(r =>
          (r.ejemplar?.codigoEjemplar ?? '').toLowerCase().includes(codigo)
        )
      : [...this.todasReservas];
  }

  filtrarDevoluciones(): void {
    const codigo = this.codigoDevolucion.trim().toLowerCase();
    this.devoluciones = codigo
      ? this.todasDevoluciones.filter(d =>
          (d.reserva?.ejemplar?.codigoEjemplar ?? '').toLowerCase().includes(codigo)
        )
      : [...this.todasDevoluciones];
  }

  /** Estilo de etiqueta (pill sutil con borde) consistente con Libros y Reportes. */
  claseEstadoReserva(estado: EstadoReserva): string {
    switch (estado) {
      case EstadoReserva.PENDIENTE:
        return 'bg-warning-subtle text-warning-emphasis border-warning-subtle';
      case EstadoReserva.ENTREGADO:
      case EstadoReserva.ACTIVA:
        return 'bg-primary-subtle text-primary border-primary-subtle';
      case EstadoReserva.DEVUELTO:
      case EstadoReserva.DEVUELTA:
        return 'bg-success-subtle text-success border-success-subtle';
      case EstadoReserva.CON_RETRASO:
        return 'bg-danger-subtle text-danger border-danger-subtle';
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
      case EstadoReserva.DEVUELTO:
      case EstadoReserva.DEVUELTA:
        return 'Devuelto';
      case EstadoReserva.CON_RETRASO:
        return 'Con retraso';
      case EstadoReserva.CANCELADO:
        return 'Cancelado';
      default:
        return estado;
    }
  }

  claseEstadoDevolucion(conforme: boolean | null | undefined): string {
    if (conforme === true) {
      return 'bg-success-subtle text-success border-success-subtle';
    }
    if (conforme === false) {
      return 'bg-danger-subtle text-danger border-danger-subtle';
    }
    return 'bg-warning-subtle text-warning-emphasis border-warning-subtle';
  }

  textoEstadoDevolucion(conforme: boolean | null | undefined): string {
    if (conforme === true) {
      return 'Conforme';
    }
    if (conforme === false) {
      return 'Con daño';
    }
    return 'Pendiente';
  }
}
