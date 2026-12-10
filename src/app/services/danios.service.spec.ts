import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { API_BASE_URL } from './api-config';
import { DaniosService } from './danios.service';

describe('DaniosService', () => {
  let service: DaniosService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()]
    });
    service = TestBed.inject(DaniosService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('debe consultar todos los daños, por id y por devolución', () => {
    service.getDanios().subscribe();
    http.expectOne(`${API_BASE_URL}/danios`).flush([]);

    service.getDanio(7).subscribe();
    http.expectOne(`${API_BASE_URL}/danios/7`).flush({});

    service.getDanioPorDevolucion(12).subscribe();
    http.expectOne(`${API_BASE_URL}/danios/devolucion/12`).flush({});
  });
});
