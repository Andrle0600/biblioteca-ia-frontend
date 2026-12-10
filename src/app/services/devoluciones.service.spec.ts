import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { API_BASE_URL } from './api-config';
import { DevolucionesService } from './devoluciones.service';

describe('DevolucionesService', () => {
  let service: DevolucionesService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()]
    });
    service = TestBed.inject(DevolucionesService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('debe consultar devoluciones, pendientes, atrasadas, por reserva y por código', () => {
    service.getDevoluciones().subscribe();
    http.expectOne(`${API_BASE_URL}/devoluciones`).flush([]);

    service.getDevolucionesPendientes().subscribe();
    http.expectOne(`${API_BASE_URL}/devoluciones/pendientes`).flush([]);

    service.getDevolucionesAtrasadas().subscribe();
    http.expectOne(`${API_BASE_URL}/devoluciones/atrasadas`).flush([]);

    service.getDevolucionPorReserva(15).subscribe();
    http.expectOne(`${API_BASE_URL}/devoluciones/reserva/15`).flush({});

    service.getPendientePorCodigoEjemplar('EJ-001').subscribe();
    http.expectOne(`${API_BASE_URL}/devoluciones/pendientes/codigo/EJ-001`).flush({});
  });

  it('debe registrar devolución conforme y devolución con daño', () => {
    service.registrarDevolucionConforme(20).subscribe();
    const reqConforme = http.expectOne(`${API_BASE_URL}/devoluciones/registrar/20`);
    expect(reqConforme.request.method).toBe('POST');
    expect(reqConforme.request.body).toEqual({
      conforme: true,
      descripcionDanio: null,
      grave: false
    });
    reqConforme.flush({});

    service.registrarDevolucionConDanio(21, 'Hojas rotas', true).subscribe();
    const reqDanio = http.expectOne(`${API_BASE_URL}/devoluciones/registrar/21`);
    expect(reqDanio.request.method).toBe('POST');
    expect(reqDanio.request.body).toEqual({
      conforme: false,
      descripcionDanio: 'Hojas rotas',
      grave: true
    });
    reqDanio.flush({});
  });
});
