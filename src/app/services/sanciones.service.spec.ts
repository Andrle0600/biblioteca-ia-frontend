import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { API_BASE_URL } from './api-config';
import { SancionesService } from './sanciones.service';

describe('SancionesService', () => {
  let service: SancionesService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()]
    });
    service = TestBed.inject(SancionesService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('debe consultar sanciones pendientes, estados y marcar una sanción como cumplida', () => {
    service.getSancionesPendientes().subscribe();
    http.expectOne(`${API_BASE_URL}/sanciones/pendientes`).flush([]);

    service.getPendientesPorUsuario(4).subscribe();
    http.expectOne(`${API_BASE_URL}/sanciones/usuario/4/pendientes`).flush([]);

    service.getEstadoPorUsuario(4).subscribe();
    http.expectOne(`${API_BASE_URL}/sanciones/usuario/4/estado`).flush({
      sancionado: true,
      cantidadPendientes: 1
    });

    service.getMiEstado().subscribe();
    http.expectOne(`${API_BASE_URL}/sanciones/mi-estado`).flush({
      sancionado: false,
      cantidadPendientes: 0
    });

    service.cumplirSancion(9).subscribe();
    const reqCumplir = http.expectOne(`${API_BASE_URL}/sanciones/9/cumplir`);
    expect(reqCumplir.request.method).toBe('PUT');
    reqCumplir.flush({ id: 9, cumplida: true });
  });
});
