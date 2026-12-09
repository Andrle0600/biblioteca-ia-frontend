import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { PortadaComponent } from './portada.component';
import { PortadasService } from '@app/services/portadas.service';

describe('Portadas reales', () => {
  beforeEach(() => TestBed.configureTestingModule({
    imports: [PortadaComponent],
    providers: [provideHttpClient(), provideHttpClientTesting()],
  }));

  afterEach(() => TestBed.inject(HttpTestingController).verify());

  it('resuelve las rutas de imágenes del backend y prioriza su URL', () => {
    const servicio = TestBed.inject(PortadasService);
    expect(servicio.urlConfigurada({ titulo: 'Libro', imagenUrl: '/img/portada.jpg' }))
      .toBe('http://localhost:8080/img/portada.jpg');
    expect(servicio.urlConfigurada({ titulo: 'Libro', imagenUrl: 'javascript:alert(1)' })).toBeNull();
    const fixture = TestBed.createComponent(PortadaComponent);
    fixture.componentRef.setInput('libro', { titulo: 'Libro', imagenUrl: 'https://editorial.test/portada.jpg' });
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('img').getAttribute('src')).toBe('https://editorial.test/portada.jpg');
  });

  it('usa un ISBN válido cuando la base de datos no tiene imagen', () => {
    const servicio = TestBed.inject(PortadasService);
    expect(servicio.urlPorIsbn({ titulo: 'Libro', isbn: '978-84-0819330-2' }))
      .toBe('https://covers.openlibrary.org/b/isbn/9788408193302-L.jpg?default=false');
    expect(servicio.urlPorIsbn({ titulo: 'Libro', isbn: 'sin ISBN' })).toBeNull();
  });

  it('busca una portada del mismo autor si el ISBN no tiene imagen y evita bucles de error', () => {
    const fixture = TestBed.createComponent(PortadaComponent);
    fixture.componentRef.setInput('libro', { titulo: 'A Sangre Fría', autor: 'Truman Capote', isbn: '9788433928184', imagenUrl: null });
    fixture.detectChanges();
    fixture.nativeElement.querySelector('img').dispatchEvent(new Event('error'));
    fixture.detectChanges();
    const consulta = TestBed.inject(HttpTestingController).expectOne(req => req.url === 'https://openlibrary.org/search.json');
    expect(consulta.request.params.get('q')).toBe('title:a sangre fria author:capote');
    consulta.flush({ docs: [{ cover_i: 228066, author_name: ['Truman Capote'] }] });
    fixture.detectChanges();
    const imagen = fixture.nativeElement.querySelector('img');
    expect(imagen.getAttribute('src')).toContain('/b/id/228066-L.jpg');
    expect(imagen.getAttribute('title')).toContain('referencia');
    imagen.dispatchEvent(new Event('error'));
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('img')).toBeNull();
    expect(fixture.nativeElement.textContent).toContain('Portada no disponible');
    TestBed.inject(HttpTestingController).expectNone(req => req.url === 'https://openlibrary.org/search.json');
  });

  it('no utiliza una portada devuelta para otro autor', () => {
    const servicio = TestBed.inject(PortadasService);
    let portada: string | null | undefined;
    servicio.buscarPorTitulo({ titulo: 'Libro', autor: 'Primo Levi' }).subscribe(url => portada = url);
    TestBed.inject(HttpTestingController).expectOne(req => req.url === 'https://openlibrary.org/search.json')
      .flush({ docs: [{ cover_i: 1, author_name: ['Otro autor'] }] });
    expect(portada).toBeNull();
  });

  it('descarta la búsqueda anterior cuando cambia el libro de la tarjeta', () => {
    const fixture = TestBed.createComponent(PortadaComponent);
    fixture.componentRef.setInput('libro', { titulo: 'Libro anterior', autor: 'Primo Levi' });
    fixture.detectChanges();
    const anterior = TestBed.inject(HttpTestingController).expectOne(req => req.url === 'https://openlibrary.org/search.json');
    fixture.componentRef.setInput('libro', { titulo: 'Libro nuevo', imagenUrl: 'https://editorial.test/nuevo.jpg' });
    fixture.detectChanges();
    anterior.flush({ docs: [{ cover_i: 1, author_name: ['Primo Levi'] }] });
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('img').getAttribute('src')).toBe('https://editorial.test/nuevo.jpg');
  });
});
