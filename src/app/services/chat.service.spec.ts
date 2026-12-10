import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { API_BASE_URL } from './api-config';
import { ChatService } from './chat.service';

describe('ChatService', () => {
  let service: ChatService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()]
    });
    service = TestBed.inject(ChatService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('debe consultar historial con límite personalizado y regenerar embeddings como texto', () => {
    service.obtenerHistorial(50).subscribe();
    const reqHist = http.expectOne(`${API_BASE_URL}/chat/historial?limite=50`);
    expect(reqHist.request.method).toBe('GET');
    reqHist.flush([]);

    let respuesta = '';
    service.regenerarEmbeddings().subscribe(r => (respuesta = r));
    const reqRegen = http.expectOne(`${API_BASE_URL}/chat/embeddings/regenerar`);
    expect(reqRegen.request.method).toBe('POST');
    expect(reqRegen.request.responseType).toBe('text');
    reqRegen.flush('Embeddings regenerados: 10 libros');
    expect(respuesta).toBe('Embeddings regenerados: 10 libros');
  });
});
