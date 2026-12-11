import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { vi } from 'vitest';

import { DashboardComponent } from './dashboard.component';
import { UsuariosService } from '@app/services/usuarios.service';
import { EjemplaresService } from '@app/services/ejemplares.service';
import { ReservasService } from '@app/services/reservas.service';
import { EstadoEjemplar } from '@app/models/ejemplar.model';
import { EstadoReserva, Reserva } from '@app/models/reserva.model';

describe('DashboardComponent', () => {
  let component: DashboardComponent;
  let fixture: ComponentFixture<DashboardComponent>;

  const crearReservaMock = (parcial: Partial<Reserva> & Pick<Reserva, 'id' | 'estado'>): Reserva => ({
    id: parcial.id,
    estado: parcial.estado,
    fechaReserva: parcial.fechaReserva ?? '2026-12-10T00:00:00',
    fechaEntrega: parcial.fechaEntrega ?? null,
    devolucion: parcial.devolucion ?? null,
    user: parcial.user ?? {
      id: 1,
      nombres: 'Ana',
      apellidos: 'Pérez',
      username: 'ana@test.com',
      dni: '12345678',
      telefono: '999888777',
      direccion: null,
      fechaNacimiento: null,
      genero: null
    },
    ejemplar: parcial.ejemplar ?? {
      id: 10,
      codigoEjemplar: `EJ-${parcial.id}`,
      estado: EstadoEjemplar.PRESTADO,
      libro: {
        id: 5,
        titulo: 'Libro Prueba',
        autor: 'Autor',
        isbn: null,
        editorial: null,
        genero: null,
        fechaPublicacion: null,
        descripcion: null,
        imagenUrl: null,
        slug: null
      }
    }
  });

  const reservasMock: Reserva[] = [
    crearReservaMock({ id: 1, estado: EstadoReserva.PENDIENTE, fechaReserva: '2026-12-11T00:00:00', fechaEntrega: null }),
    crearReservaMock({ id: 2, estado: EstadoReserva.ENTREGADO, fechaReserva: '2026-12-08T00:00:00', fechaEntrega: '2026-12-09T10:30:00' }),
    crearReservaMock({ id: 3, estado: EstadoReserva.CON_RETRASO, fechaReserva: '2026-11-20T00:00:00', fechaEntrega: '2026-11-21T09:00:00' }),
    crearReservaMock({ id: 4, estado: EstadoReserva.DEVUELTO, fechaReserva: '2026-12-01T00:00:00', fechaEntrega: '2026-12-02T09:00:00' }),
    crearReservaMock({ id: 5, estado: EstadoReserva.CANCELADO, fechaReserva: '2026-12-12T00:00:00', fechaEntrega: null })
  ];

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DashboardComponent],
      providers: [
        { provide: UsuariosService, useValue: { getUsuarios: vi.fn().mockReturnValue(of([])) } },
        { provide: EjemplaresService, useValue: { getEjemplares: vi.fn().mockReturnValue(of([])) } },
        {
          provide: ReservasService,
          useValue: {
            getReservas: vi.fn().mockReturnValue(of(reservasMock)),
            getReservasPendientes: vi.fn().mockReturnValue(of([])),
            getReservasAtrasadas: vi.fn().mockReturnValue(of([]))
          }
        }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(DashboardComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('debe listar solo los préstamos activos excluyendo CANCELADO y DEVUELTO', () => {
    expect(component.prestamosActivos.map(r => r.estado)).toEqual([
      EstadoReserva.PENDIENTE,
      EstadoReserva.ENTREGADO,
      EstadoReserva.CON_RETRASO
    ]);
  });

  it('debe calcular fecha estimada de devolución sin dejar celdas vacías', () => {
    const filas = fixture.nativeElement.querySelectorAll('tbody tr');
    expect(filas.length).toBe(3);

    // Fila 1: PENDIENTE -> fechaReserva (11/12/2026) + 7 días = 18/12/2026
    expect(filas[0].querySelectorAll('td')[5].textContent.trim()).toBe('18/12/2026');
    // Fila 2: ENTREGADO -> fechaEntrega (09/12/2026) + 7 días = 16/12/2026
    expect(filas[1].querySelectorAll('td')[5].textContent.trim()).toBe('16/12/2026');
    // Fila 3: CON_RETRASO -> fechaEntrega (21/11/2026) + 7 días = 28/11/2026
    expect(filas[2].querySelectorAll('td')[5].textContent.trim()).toBe('28/11/2026');
  });

  it('debe mostrar 0 en Devoluciones Atrasadas cuando no existen atrasadas', () => {
    const tarjetaAtrasadas = fixture.nativeElement.querySelector('.bg-danger');
    expect(tarjetaAtrasadas.querySelector('.spinner-border')).toBeNull();
    expect(tarjetaAtrasadas.querySelector('.card-text').textContent.trim()).toBe('0');
  });
});
