import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ActivatedRoute, ParamMap, convertToParamMap, provideRouter } from '@angular/router';
import { BehaviorSubject } from 'rxjs';
import { API_BASE_URL } from '@app/services/api-config';

import { CatalogoComponent } from './catalogo.component';

describe('CatalogoComponent', () => {
  let component: CatalogoComponent;
  let fixture: ComponentFixture<CatalogoComponent>;
  let parametros: BehaviorSubject<ParamMap>;

  beforeEach(async () => {
    parametros = new BehaviorSubject(convertToParamMap({}));
    await TestBed.configureTestingModule({
      imports: [CatalogoComponent],
      providers: [
        provideHttpClient(), provideHttpClientTesting(), provideRouter([]),
        { provide: ActivatedRoute, useValue: { queryParamMap: parametros.asObservable() } },
      ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CatalogoComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    const http = TestBed.inject(HttpTestingController);
    http.expectOne(`${API_BASE_URL}/libros/editoriales`).flush([]);
    http.expectOne(`${API_BASE_URL}/libros/generos`).flush([]);
    http.expectOne(`${API_BASE_URL}/libros`).flush([]);
  });

  afterEach(() => TestBed.inject(HttpTestingController).verify());

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('actualiza la búsqueda al abrir otra recomendación sin salir del catálogo', () => {
    const http = TestBed.inject(HttpTestingController);
    parametros.next(convertToParamMap({ titulo: 'El Pez en el Agua' }));
    const primera = http.expectOne(req => req.url === `${API_BASE_URL}/libros/filtrar`);
    expect(primera.request.params.get('titulo')).toBe('El Pez en el Agua');
    primera.flush([]);
    component.filtroForm.patchValue({ editorial: 'Filtro anterior' });
    parametros.next(convertToParamMap({ titulo: 'A Sangre Fría' }));
    const segunda = http.expectOne(req => req.url === `${API_BASE_URL}/libros/filtrar`);
    expect(segunda.request.params.get('titulo')).toBe('A Sangre Fría');
    expect(segunda.request.params.get('editorial')).toBe('');
    segunda.flush([]);
    expect(component.filtroForm.value.titulo).toBe('A Sangre Fría');
  });
});
