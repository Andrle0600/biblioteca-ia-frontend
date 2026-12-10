import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { of, Subject, throwError } from 'rxjs';
import { vi } from 'vitest';

import { EjemplaresComponent } from './ejemplares.component';
import { EjemplaresService } from '@app/services/ejemplares.service';
import { LibrosService } from '@app/services/libros.service';
import { EtiquetaPdfService } from '@app/services/etiqueta-pdf.service';
import { AuthService } from '@app/services/auth.service';
import { Ejemplar, EstadoEjemplar } from '@app/models/ejemplar.model';

describe('EjemplaresComponent', () => {
  let component: EjemplaresComponent;
  let fixture: ComponentFixture<EjemplaresComponent>;
  let ejemplaresServiceSpy: {
    getEjemplares: ReturnType<typeof vi.fn>;
    getEjemplar: ReturnType<typeof vi.fn>;
    getUbicaciones: ReturnType<typeof vi.fn>;
  };
  let etiquetaPdfServiceSpy: {
    generarPdf: ReturnType<typeof vi.fn>;
  };

  const ejemplarPrueba: Ejemplar = {
    id: 7,
    codigoEjemplar: 'LDLS-60113-001',
    estado: EstadoEjemplar.DISPONIBLE,
    ubicacion: { id: 1, estante: 'A1', posicion: '01' },
    libro: {
      id: 1,
      titulo: 'La danza de los signos',
      autor: 'Autor',
      isbn: '978-1234567890',
      editorial: 'Ed',
      genero: 'Ensayo',
      fechaPublicacion: '2022-01-01',
      descripcion: '',
      imagenUrl: null,
      slug: 'la-danza-de-los-signos'
    }
  };

  beforeEach(async () => {
    ejemplaresServiceSpy = {
      getEjemplares: vi.fn().mockReturnValue(of([ejemplarPrueba])),
      getEjemplar: vi.fn().mockReturnValue(of(ejemplarPrueba)),
      getUbicaciones: vi.fn().mockReturnValue(of([]))
    };

    etiquetaPdfServiceSpy = {
      generarPdf: vi.fn().mockReturnValue(new Blob(['%PDF-1.3'], { type: 'application/pdf' }))
    };

    await TestBed.configureTestingModule({
      imports: [EjemplaresComponent],
      providers: [
        provideHttpClient(),
        { provide: EjemplaresService, useValue: ejemplaresServiceSpy },
        { provide: LibrosService, useValue: { getLibros: () => of([]) } },
        { provide: EtiquetaPdfService, useValue: etiquetaPdfServiceSpy },
        { provide: AuthService, useValue: { isAdmin: () => true } },
        {
          provide: NgbModal,
          useValue: { open: () => ({ componentInstance: {}, result: Promise.resolve('dismissed') }) }
        }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(EjemplaresComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('no descarga nada si el usuario cancela la confirmación', () => {
    const confirmSpy = vi.spyOn(window, 'confirm').mockReturnValue(false);

    component.descargarEtiqueta(ejemplarPrueba);

    expect(confirmSpy).toHaveBeenCalledWith(
      'Desea descargar la etiqueta para el ejemplar LDLS-60113-001 del libro La danza de los signos'
    );
    expect(ejemplaresServiceSpy.getEjemplar).not.toHaveBeenCalled();
  });

  it('deshabilita solo la fila en proceso, descarga el PDF y rehabilita al terminar', () => {
    vi.spyOn(window, 'confirm').mockReturnValue(true);
    const subject = new Subject<Ejemplar>();
    ejemplaresServiceSpy.getEjemplar.mockReturnValue(subject.asObservable());

    const createUrlSpy = vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:test');
    const revokeUrlSpy = vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => {});
    const clickSpy = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});

    component.descargarEtiqueta(ejemplarPrueba);

    expect(component.estaDescargandoEtiqueta(7)).toBe(true);
    expect(component.estaDescargandoEtiqueta(8)).toBe(false);

    subject.next(ejemplarPrueba);
    subject.complete();

    expect(etiquetaPdfServiceSpy.generarPdf).toHaveBeenCalledTimes(1);
    expect(createUrlSpy).toHaveBeenCalledTimes(1);
    expect(clickSpy).toHaveBeenCalledTimes(1);
    expect(revokeUrlSpy).toHaveBeenCalledWith('blob:test');
    expect(component.estaDescargandoEtiqueta(7)).toBe(false);
  });

  it('muestra alert y rehabilita el botón si falla la obtención del ejemplar', () => {
    vi.spyOn(window, 'confirm').mockReturnValue(true);
    const alertSpy = vi.spyOn(window, 'alert').mockImplementation(() => {});
    ejemplaresServiceSpy.getEjemplar.mockReturnValue(throwError(() => new Error('HTTP 500')));

    component.descargarEtiqueta(ejemplarPrueba);

    expect(alertSpy).toHaveBeenCalledWith(
      'No se pudo obtener el ejemplar para generar la etiqueta.'
    );
    expect(component.estaDescargandoEtiqueta(7)).toBe(false);
  });
});
