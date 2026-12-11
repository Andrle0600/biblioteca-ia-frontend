import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideRouter } from '@angular/router';
import { of } from 'rxjs';

import { PrestamoComponent } from './prestamo.component';
import { AuthService } from '@app/services/auth.service';
import { ReservasService } from '@app/services/reservas.service';
import { EstadoReserva } from '@app/models/reserva.model';

describe('PrestamoComponent', () => {
  let component: PrestamoComponent;
  let fixture: ComponentFixture<PrestamoComponent>;
  let reservasServiceSpy: { crearReserva: ReturnType<typeof vi.fn> };
  let authServiceMock: { user$: ReturnType<typeof of>; actualizarUsuarioConReserva: ReturnType<typeof vi.fn> };

  beforeEach(async () => {
    reservasServiceSpy = { crearReserva: vi.fn() };
    authServiceMock = {
      user$: of({ id: 1, nombres: 'Usuario', apellidos: 'De Prueba', username: 'test@test.com', reservas: [] }),
      actualizarUsuarioConReserva: vi.fn()
    };

    await TestBed.configureTestingModule({
      imports: [PrestamoComponent],
      providers: [
        provideHttpClient(),
        provideRouter([]),
        { provide: AuthService, useValue: authServiceMock },
        { provide: ReservasService, useValue: reservasServiceSpy }
      ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PrestamoComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should send only reservation data with fechaRecojo on submit', () => {
    const reservaMock = {
      id: 10,
      user: { id: 1, username: 'test@test.com', dni: '12345678', telefono: '999999999', nombres: 'Usuario', apellidos: 'De Prueba' },
      ejemplar: { id: 5, codigoEjemplar: 'EJ-001', estado: 'RESERVADO' },
      fechaReserva: `${component.minDate}T00:00:00`,
      fechaEntrega: null,
      estado: EstadoReserva.PENDIENTE,
      devolucion: null
    };
    reservasServiceSpy.crearReserva.mockReturnValue(of(reservaMock));

    component.usuario = { id: 1, nombres: 'Usuario', apellidos: 'De Prueba', username: 'test@test.com', dni: '12345678', telefono: '999999999', enabled: true };
    component.ejemplar = { id: 5, codigoEjemplar: 'EJ-001', estado: 'DISPONIBLE' as any };
    // Seleccionar una fecha válida que no sea domingo
    const fecha = new Date(component.minDate + 'T00:00:00');
    if (fecha.getDay() === 0) {
      fecha.setDate(fecha.getDate() + 1);
    }
    const y = fecha.getFullYear();
    const m = (fecha.getMonth() + 1).toString().padStart(2, '0');
    const d = fecha.getDate().toString().padStart(2, '0');
    component.fechaRecojo = `${y}-${m}-${d}`;

    component.enviarReserva();

    expect(reservasServiceSpy.crearReserva).toHaveBeenCalledWith({
      usuarioId: 1,
      ejemplarId: 5,
      fechaRecojo: component.fechaRecojo
    });
    expect(authServiceMock.actualizarUsuarioConReserva).toHaveBeenCalledWith(reservaMock);
    expect(component.reservaSuccess).toBe(true);
  });
});
