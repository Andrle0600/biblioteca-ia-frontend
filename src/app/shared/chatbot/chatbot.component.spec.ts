import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HTTP_INTERCEPTORS, provideHttpClient, withInterceptorsFromDi } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { BehaviorSubject } from 'rxjs';
import { ChatbotComponent } from './chatbot.component';
import { AuthService } from '@app/services/auth.service';
import { API_BASE_URL } from '@app/services/api-config';
import { TokenInterceptor } from '@app/interceptors/token-interceptor';

describe('Chatbot conectado a la API', () => {
  let fixture: ComponentFixture<ChatbotComponent>;
  let componente: ChatbotComponent;
  let http: HttpTestingController;
  let usuario: BehaviorSubject<{ id: number } | null>;

  beforeEach(async () => {
    usuario = new BehaviorSubject<{ id: number } | null>({ id: 1 });
    TestBed.configureTestingModule({
      imports: [ChatbotComponent],
      providers: [
        provideRouter([]),
        provideHttpClient(withInterceptorsFromDi()),
        provideHttpClientTesting(),
        { provide: HTTP_INTERCEPTORS, useClass: TokenInterceptor, multi: true },
        { provide: AuthService, useValue: {
          user$: usuario.asObservable(),
          isAuthenticated: () => !!usuario.value,
          getToken: () => usuario.value ? 'jwt-de-la-prueba' : null,
          logout: () => usuario.next(null),
        } },
      ],
    });
    fixture = TestBed.createComponent(ChatbotComponent);
    componente = fixture.componentInstance;
    http = TestBed.inject(HttpTestingController);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
  });

  afterEach(() => http.verify());

  function abrir(historial: unknown[] = []) {
    componente.alternar();
    fixture.detectChanges();
    const solicitud = http.expectOne(`${API_BASE_URL}/chat/historial?limite=30`);
    expect(solicitud.request.headers.get('Authorization')).toBe('Bearer jwt-de-la-prueba');
    solicitud.flush(historial);
    fixture.detectChanges();
  }

  it('pide iniciar sesión sin consultar la API si no hay usuario', () => {
    usuario.next(null);
    componente.alternar();
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Inicia sesión');
    expect(fixture.nativeElement.querySelector('textarea')).toBeNull();
    http.expectNone(req => req.url.includes('/chat/'));
  });

  it('carga el historial autenticado y lo conserva al cerrar y reabrir', () => {
    abrir([{ id: 1, rolMensaje: 'asistente_llm', contenido: 'Respuesta guardada', fechaHora: '2026-01-01' }]);
    expect(fixture.nativeElement.textContent).toContain('Respuesta guardada');
    componente.cerrar();
    componente.alternar();
    http.expectNone(req => req.url.includes('/chat/historial'));
  });

  it('envía un mensaje una sola vez con JWT y muestra los libros de la respuesta', async () => {
    abrir();
    componente.borrador.set('  Recomienda una lectura  ');
    componente.enviar();
    componente.enviar();
    fixture.detectChanges();
    const solicitud = http.expectOne(`${API_BASE_URL}/chat/mensaje`);
    expect(solicitud.request.method).toBe('POST');
    expect(solicitud.request.body).toEqual({ mensaje: 'Recomienda una lectura' });
    expect(solicitud.request.headers.get('Authorization')).toBe('Bearer jwt-de-la-prueba');
    await fixture.whenStable();
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('textarea').disabled).toBe(true);
    solicitud.flush({ respuesta: 'Una respuesta del servidor', librosSugeridos: [
      { id: 4, titulo: 'El Pez en el Agua', autor: 'Mario Vargas Llosa', genero: 'Biografía', similitud: .8 },
    ] });
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Una respuesta del servidor');
    expect(fixture.nativeElement.querySelector('.chat-books a').getAttribute('href')).toContain('/catalogo?titulo=');
    expect(componente.enviando()).toBe(false);
  });

  it('muestra el error de conexión sin inventar una respuesta del asistente', () => {
    abrir();
    componente.borrador.set('Un mensaje');
    componente.enviar();
    http.expectOne(`${API_BASE_URL}/chat/mensaje`).flush('Servicio no disponible', { status: 502, statusText: 'Bad Gateway' });
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('no pudo responder');
    expect(componente.mensajes().filter(m => m.rol === 'asistente_llm')).toHaveLength(0);
    expect(componente.enviando()).toBe(false);
  });

  it('pide renovar la sesión cuando la API rechaza el JWT', () => {
    componente.alternar();
    http.expectOne(`${API_BASE_URL}/chat/historial?limite=30`).flush('', { status: 403, statusText: 'Forbidden' });
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Tu sesión venció');
    expect(fixture.nativeElement.querySelector('textarea')).toBeNull();
  });

  it('cancela las solicitudes y borra la conversación al cambiar de cuenta', () => {
    abrir();
    componente.borrador.set('Conversación de la cuenta anterior');
    componente.enviar();
    const anterior = http.expectOne(`${API_BASE_URL}/chat/mensaje`);
    usuario.next({ id: 2 });
    expect(anterior.cancelled).toBe(true);
    http.expectOne(`${API_BASE_URL}/chat/historial?limite=30`).flush([]);
    fixture.detectChanges();
    expect(componente.mensajes()).toHaveLength(0);
    expect(componente.borrador()).toBe('');
  });

  it('presenta el contenido del historial como texto y no ejecuta HTML', () => {
    abrir([{ id: 1, rolMensaje: 'asistente_llm', contenido: '<img src=x onerror=alert(1)>', fechaHora: '2026-01-01' }]);
    expect(fixture.nativeElement.querySelector('.chat-message img')).toBeNull();
    expect(fixture.nativeElement.querySelector('.chat-message').textContent).toContain('<img src=x');
    componente.borrador.set('   ');
    componente.enviar();
    http.expectNone(`${API_BASE_URL}/chat/mensaje`);
  });
});
