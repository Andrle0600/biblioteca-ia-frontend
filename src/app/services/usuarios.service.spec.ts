import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { API_BASE_URL } from './api-config';
import { UsuariosService } from './usuarios.service';

describe('UsuariosService', () => {
  let service: UsuariosService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()]
    });
    service = TestBed.inject(UsuariosService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('debe consultar lectores, buscar por DNI y verificar aptitud de reserva', () => {
    service.getLectores('ana').subscribe();
    http.expectOne(`${API_BASE_URL}/usuarios/lectores?q=ana`).flush([]);

    service.buscarPorDni('12345678').subscribe();
    http.expectOne(`${API_BASE_URL}/usuarios/dni/12345678`).flush({});

    service.esAptoParaReserva(3).subscribe();
    http.expectOne(`${API_BASE_URL}/usuarios/3/apto-reserva`).flush({ apto: true });
  });
});
