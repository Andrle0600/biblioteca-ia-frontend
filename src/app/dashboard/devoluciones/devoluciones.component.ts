import { Component, OnInit, TemplateRef, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { DevolucionesService } from '@app/services/devoluciones.service';
import { AuthService } from '@app/services/auth.service';
import { Devolucion } from '@app/models/devolucion.model';
import { EstadoReserva } from '@app/models/reserva.model';

const DIAS_DEVOLUCION_ESTIMADA = 7;
const ESTADOS_EXCLUIDOS: ReadonlySet<EstadoReserva> = new Set([
  EstadoReserva.CANCELADO,
  EstadoReserva.DEVUELTO
]);

@Component({
  selector: 'app-devoluciones',
  imports: [CommonModule, FormsModule],
  templateUrl: './devoluciones.component.html',
  styleUrl: './devoluciones.component.scss'
})
export class DevolucionesComponent implements OnInit {
  @ViewChild('modalDanio') modalDanio!: TemplateRef<unknown>;
  @ViewChild('modalPreguntaDanio') modalPreguntaDanio!: TemplateRef<unknown>;

  devoluciones: Devolucion[] = [];
  codigo: string = '';
  devolviendoId: number | null = null;
  guardandoDanio = false;
  devolucionSeleccionada: Devolucion | null = null;
  descripcionDanio = '';
  danioGrave = false;
  errorDanio: string | null = null;
  private todas: Devolucion[] = [];

  constructor(
    private devolucionesService: DevolucionesService,
    private modalService: NgbModal,
    public authService: AuthService
  ) { }

  ngOnInit(): void {
    this.cargarDevoluciones();
  }

  /** Devoluciones abiertas cuya reserva no está CANCELADO ni DEVUELTO. */
  cargarDevoluciones(): void {
    this.devolucionesService.getDevolucionesPendientes().subscribe({
      next: (data) => {
        this.todas = data.filter(d => d.reserva && !ESTADOS_EXCLUIDOS.has(d.reserva.estado));
        this.aplicarFiltro();
      },
      error: (err) => {
        console.error('Error al cargar las devoluciones', err);
        this.todas = [];
        this.devoluciones = [];
      }
    });
  }

  buscarDevolucion(): void {
    this.aplicarFiltro();
  }

  private aplicarFiltro(): void {
    const codigo = this.codigo.trim().toLowerCase();
    this.devoluciones = codigo
      ? this.todas.filter(d => (d.reserva.ejemplar?.codigoEjemplar ?? '').toLowerCase().includes(codigo))
      : [...this.todas];
  }

  fechaEstimadaDevolucion(devolucion: Devolucion): Date | null {
    const fechaEntrega = devolucion.reserva?.fechaEntrega;
    if (!fechaEntrega) return null;
    const fecha = new Date(fechaEntrega);
    fecha.setDate(fecha.getDate() + DIAS_DEVOLUCION_ESTIMADA);
    return fecha;
  }

  estaConRetraso(devolucion: Devolucion): boolean {
    const estimada = this.fechaEstimadaDevolucion(devolucion);
    return !!estimada && new Date() > estimada;
  }

  devolver(devolucion: Devolucion): void {
    const nombreUsuario = `${devolucion.reserva.user?.nombres ?? ''} ${devolucion.reserva.user?.apellidos ?? ''}`.trim();
    const codigoEjemplar = devolucion.reserva.ejemplar?.codigoEjemplar ?? '';

    if (!confirm(`¿Desea registrar la devolución de ${nombreUsuario} del ejemplar ${codigoEjemplar}?`)) {
      return;
    }

    this.modalService
      .open(this.modalPreguntaDanio, { centered: true, size: 'sm', backdrop: 'static' })
      .result.then(
        (tieneDanio: boolean) => {
          if (tieneDanio) {
            this.abrirModalDanio(devolucion);
          } else {
            this.registrarDevolucionConforme(devolucion);
          }
        },
        () => { /* Cerrado sin responder: no se registra nada */ }
      );
  }

  private registrarDevolucionConforme(devolucion: Devolucion): void {
    this.devolviendoId = devolucion.id;
    this.devolucionesService.registrarDevolucionConforme(devolucion.reserva.id).subscribe({
      next: () => {
        this.devolviendoId = null;
        this.cargarDevoluciones();
      },
      error: (err) => {
        this.devolviendoId = null;
        console.error('Error al registrar la devolución conforme', err);
        alert(err?.error?.message || 'No se pudo registrar la devolución');
      }
    });
  }

  private abrirModalDanio(devolucion: Devolucion): void {
    this.devolucionSeleccionada = devolucion;
    this.descripcionDanio = '';
    this.danioGrave = false;
    this.errorDanio = null;
    this.guardandoDanio = false;
    this.modalService.open(this.modalDanio);
  }

  registrarDanio(): void {
    if (!this.devolucionSeleccionada) return;

    const descripcion = this.descripcionDanio.trim();
    if (!descripcion) {
      this.errorDanio = 'La observación del daño es obligatoria';
      return;
    }

    this.guardandoDanio = true;
    this.errorDanio = null;

    this.devolucionesService
      .registrarDevolucionConDanio(this.devolucionSeleccionada.reserva.id, descripcion, this.danioGrave)
      .subscribe({
        next: () => {
          this.guardandoDanio = false;
          this.devolucionSeleccionada = null;
          this.modalService.dismissAll();
          this.cargarDevoluciones();
        },
        error: (err) => {
          this.guardandoDanio = false;
          console.error('Error al registrar la devolución con daño', err);
          this.errorDanio = err?.error?.message || 'No se pudo registrar la devolución con daño';
        }
      });
  }
}
