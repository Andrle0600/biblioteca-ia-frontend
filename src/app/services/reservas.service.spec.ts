import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { API_BASE_URL } from './api-config';
import { ReservasService } from './reservas.service';

describe('ReservasService', () => {
  let service: ReservasService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()]
    });
    service = TestBed.inject(ReservasService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('debe consultar reservas pendientes (con y sin filtro q), entregadas, propias y por usuario', () => {
    service.getReservasPendientes().subscribe();
    http.expectOne(`${API_BASE_URL}/reservas/pendientes`).flush([]);

    service.getReservasPendientes('Juan').subscribe();
    http.expectOne(`${API_BASE_URL}/reservas/pendientes?q=Juan`).flush([]);

    service.getReservasEntregadas().subscribe();
    http.expectOne(`${API_BASE_URL}/reservas/entregadas`).flush([]);

    service.getMisReservas().subscribe();
    http.expectOne(`${API_BASE_URL}/reservas/mis-reservas`).flush([]);

    service.getReservasPorUsuario(8).subscribe();
    http.expectOne(`${API_BASE_URL}/reservas/usuario/8`).flush([]);
  });

  it('debe entregar y cancelar reservas', () => {
    service.entregarReserva(5).subscribe();
    const reqEntregar = http.expectOne(`${API_BASE_URL}/reservas/5/entregar`);
    expect(reqEntregar.request.method).toBe('PUT');
    reqEntregar.flush({});

    service.cancelarReserva(5).subscribe();
    const reqCancelar = http.expectOne(`${API_BASE_URL}/reservas/5/cancelar`);
    expect(reqCancelar.request.method).toBe('PUT');
    reqCancelar.flush({});
  });
});
