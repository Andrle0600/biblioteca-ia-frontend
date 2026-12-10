import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { API_BASE_URL } from './api-config';
import { UbicacionesService } from './ubicaciones.service';

describe('UbicacionesService', () => {
  let service: UbicacionesService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()]
    });
    service = TestBed.inject(UbicacionesService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('debe consultar todas las ubicaciones y una por id', () => {
    service.getUbicaciones().subscribe();
    const reqList = http.expectOne(`${API_BASE_URL}/ubicaciones`);
    expect(reqList.request.method).toBe('GET');
    reqList.flush([]);

    service.getUbicacion(3).subscribe();
    const reqOne = http.expectOne(`${API_BASE_URL}/ubicaciones/3`);
    expect(reqOne.request.method).toBe('GET');
    reqOne.flush({ id: 3, estante: '1', posicion: 'A', ejemplares: [] });
  });

  it('debe crear, actualizar enviando id en el cuerpo y eliminar una ubicación', () => {
    service.crearUbicacion({ estante: '2', posicion: 'B' }).subscribe();
    const reqCreate = http.expectOne(`${API_BASE_URL}/ubicaciones`);
    expect(reqCreate.request.method).toBe('POST');
    expect(reqCreate.request.body).toEqual({ estante: '2', posicion: 'B' });
    reqCreate.flush({ id: 10, estante: '2', posicion: 'B', ejemplares: [] });

    service.actualizarUbicacion(10, { estante: '2', posicion: 'C' }).subscribe();
    const reqUpdate = http.expectOne(`${API_BASE_URL}/ubicaciones/10`);
    expect(reqUpdate.request.method).toBe('PUT');
    expect(reqUpdate.request.body).toEqual({ id: 10, estante: '2', posicion: 'C' });
    reqUpdate.flush({ id: 10, estante: '2', posicion: 'C', ejemplares: [] });

    service.eliminarUbicacion(10).subscribe();
    const reqDelete = http.expectOne(`${API_BASE_URL}/ubicaciones/10`);
    expect(reqDelete.request.method).toBe('DELETE');
    reqDelete.flush(null);
  });
});
