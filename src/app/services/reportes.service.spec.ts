import { TestBed } from '@angular/core/testing';
import { HttpHeaders, provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { API_BASE_URL } from './api-config';
import { ReportesService } from './reportes.service';

describe('ReportesService', () => {
  let service: ReportesService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()]
    });
    service = TestBed.inject(ReportesService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('debe descargar reporte de catálogo y extraer el nombre UTF-8 del Content-Disposition', () => {
    let nombre = '';
    service.obtenerReporteCatalogoLibros().subscribe(archivo => {
      nombre = archivo.nombreArchivo;
      expect(archivo.blob).toBeInstanceOf(Blob);
    });

    const req = http.expectOne(`${API_BASE_URL}/reportes/catalogo-libros`);
    expect(req.request.responseType).toBe('blob');
    req.flush(new Blob(['xlsx']), {
      headers: new HttpHeaders({
        'Content-Disposition': "attachment; filename*=UTF-8''Cat%C3%A1logo%20de%20libros.xlsx"
      })
    });
    expect(nombre).toBe('Catálogo de libros.xlsx');
  });

  it('debe descargar ejemplares, préstamos y devoluciones enviando rango de fechas opcional', () => {
    service.obtenerReporteEjemplares().subscribe();
    http.expectOne(`${API_BASE_URL}/reportes/ejemplares`).flush(new Blob(['xlsx']));

    service.obtenerReportePrestamos({ desde: '2026-01-01', hasta: '2026-01-31' }).subscribe();
    const reqPrestamos = http.expectOne(
      req =>
        req.url === `${API_BASE_URL}/reportes/prestamos` &&
        req.params.get('desde') === '2026-01-01' &&
        req.params.get('hasta') === '2026-01-31'
    );
    reqPrestamos.flush(new Blob(['xlsx']));

    service.obtenerReporteDevoluciones({ desde: '2026-02-01' }).subscribe();
    const reqDev = http.expectOne(
      req =>
        req.url === `${API_BASE_URL}/reportes/devoluciones` &&
        req.params.get('desde') === '2026-02-01' &&
        !req.params.has('hasta')
    );
    reqDev.flush(new Blob(['xlsx']));
  });
});
