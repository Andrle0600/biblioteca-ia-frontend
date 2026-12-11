import { Component, OnInit } from '@angular/core';
import { ReservasService } from '@app/services/reservas.service';
import { AuthService } from '@app/services/auth.service';
import { CommonModule } from '@angular/common';
import { EstadoReserva, Reserva } from '@app/models/reserva.model';
import { FormsModule } from '@angular/forms';

const DIAS_DEVOLUCION_ESTIMADA = 7;

@Component({
  selector: 'app-reservas',
  imports: [CommonModule, FormsModule],
  templateUrl: './reservas.component.html',
  styleUrl: './reservas.component.scss'
})
export class ReservasComponent implements OnInit {
  reservas: Reserva[] = [];
  dni: string = '';
  entregandoId: number | null = null;

  constructor(private reservasService: ReservasService, public authService: AuthService) { }

  ngOnInit(): void {
    this.cargarReservas();
  }

  /** Carga solo reservas aún no entregadas (estado PENDIENTE). */
  cargarReservas(): void {
    const dni = this.dni.trim();
    this.reservasService.getReservasPendientes(dni || undefined).subscribe({
      next: (data) => {
        this.reservas = data.filter(r =>
          r.estado === EstadoReserva.PENDIENTE &&
          (!dni || (r.user?.dni ?? '').includes(dni))
        );
      },
      error: (err) => {
        console.error('Error al cargar las reservas', err);
        this.reservas = [];
      }
    });
  }

  buscarReserva(): void {
    this.cargarReservas();
  }

  fechaEstimadaDevolucion(reserva: Reserva): Date | null {
    if (!reserva.fechaReserva) return null;
    const fecha = new Date(reserva.fechaReserva);
    fecha.setDate(fecha.getDate() + DIAS_DEVOLUCION_ESTIMADA);
    return fecha;
  }

  entregarReserva(reserva: Reserva): void {
    const nombreCompleto = `${reserva.user?.nombres ?? ''} ${reserva.user?.apellidos ?? ''}`.trim();
    if (!confirm(`¿Entregar ejemplar físico a ${nombreCompleto}?`)) return;

    this.entregandoId = reserva.id;
    this.reservasService.entregarReserva(reserva.id).subscribe({
      next: () => {
        this.entregandoId = null;
        this.cargarReservas();
      },
      error: (err) => {
        this.entregandoId = null;
        console.error('Error al entregar la reserva', err);
        alert(err?.error?.message || 'No se pudo entregar la reserva');
      }
    });
  }
}
