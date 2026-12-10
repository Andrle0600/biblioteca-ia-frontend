import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { API_BASE_URL } from './api-config';
import { EjemplaresService } from './ejemplares.service';

describe('EjemplaresService', () => {
  let service: EjemplaresService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()]
    });
    service = TestBed.inject(EjemplaresService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('debe consultar ejemplares por libro, estados, disponibles y ubicaciones', () => {
    service.getEjemplaresPorLibro(2).subscribe();
    http.expectOne(`${API_BASE_URL}/ejemplares/libro/2`).flush([]);

    service.getEstadosDesdeApi().subscribe();
    http.expectOne(`${API_BASE_URL}/ejemplares/estados`).flush([]);

    service.getEjemplaresDisponibles().subscribe();
    http.expectOne(`${API_BASE_URL}/ejemplares/disponibles`).flush([]);

    service.getEjemplaresDisponiblesPorLibro(2).subscribe();
    http.expectOne(`${API_BASE_URL}/ejemplares/disponibles-por-libro/2`).flush([]);

    service.existeEjemplarDisponiblePorLibro(2).subscribe();
    http.expectOne(`${API_BASE_URL}/ejemplares/existe-disponible-por-libro/2`).flush(true);

    service.getUbicacionesDeEjemplares().subscribe();
    http.expectOne(`${API_BASE_URL}/ejemplares/ubicaciones`).flush([]);
  });
});
