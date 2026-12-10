import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { API_BASE_URL } from './api-config';
import { LibrosService } from './libros.service';

describe('LibrosService', () => {
  let service: LibrosService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()]
    });
    service = TestBed.inject(LibrosService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('debe consultar un libro por slug y buscar con HttpParams', () => {
    service.getLibroPorSlug('el-pez-en-el-agua').subscribe();
    http.expectOne(`${API_BASE_URL}/libros/slug/el-pez-en-el-agua`).flush({});

    service.buscarLibros('Cien años').subscribe();
    const req = http.expectOne(
      r => r.url === `${API_BASE_URL}/libros/buscar` && r.params.get('nombreLibro') === 'Cien años'
    );
    req.flush([]);
  });
});
