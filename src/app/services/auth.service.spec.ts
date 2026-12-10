import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { API_BASE_URL } from './api-config';
import { AuthService } from './auth.service';

describe('AuthService', () => {
  let service: AuthService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])]
    });
    service = TestBed.inject(AuthService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('debe autenticar y registrar usuarios mediante /api/auth', () => {
    service.autenticar({ username: 'ana@correo.com', password: 'secret' }).subscribe();
    const reqLogin = http.expectOne(`${API_BASE_URL}/auth/login`);
    expect(reqLogin.request.method).toBe('POST');
    reqLogin.flush({ token: 'a.b.c', user: { id: 1 } });

    let mensaje = '';
    service
      .registrar({
        dni: '12345678',
        nombres: 'Ana',
        apellidos: 'Pérez',
        fechaNacimiento: '2000-01-15',
        genero: 'Femenino',
        username: 'ana@correo.com',
        telefono: '987654321',
        direccion: 'Av. Principal 123',
        password: 'password123'
      })
      .subscribe(res => (mensaje = res));

    const reqReg = http.expectOne(`${API_BASE_URL}/auth/registrar`);
    expect(reqReg.request.method).toBe('POST');
    expect(reqReg.request.responseType).toBe('text');
    reqReg.flush('Usuario registrado correctamente');
    expect(mensaje).toBe('Usuario registrado correctamente');
  });
});
