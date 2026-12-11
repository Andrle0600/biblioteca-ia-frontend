import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpErrorResponse } from '@angular/common/http';
import { of, throwError } from 'rxjs';
import { vi } from 'vitest';

import { ReporteComponent } from './reporte.component';
import { ReportesService } from '@app/services/reportes.service';
import { ArchivoReporte } from '@app/models/reporte.model';

describe('ReporteComponent', () => {
  let component: ReporteComponent;
  let fixture: ComponentFixture<ReporteComponent>;
  let reportesServiceMock: {
    obtenerReporteCatalogoLibros: ReturnType<typeof vi.fn>;
    obtenerReporteEjemplares: ReturnType<typeof vi.fn>;
    obtenerReportePrestamos: ReturnType<typeof vi.fn>;
    obtenerReporteDevoluciones: ReturnType<typeof vi.fn>;
    guardarArchivoEnNavegador: ReturnType<typeof vi.fn>;
    extraerMensajeError: ReturnType<typeof vi.fn>;
  };

  const crearArchivo = (nombreArchivo: string): ArchivoReporte => ({
    blob: new Blob(['xlsx']),
    nombreArchivo
  });

  beforeEach(async () => {
    reportesServiceMock = {
      obtenerReporteCatalogoLibros: vi.fn().mockReturnValue(of(crearArchivo('Catálogo de libros.xlsx'))),
      obtenerReporteEjemplares: vi.fn().mockReturnValue(of(crearArchivo('Ejemplares.xlsx'))),
      obtenerReportePrestamos: vi.fn().mockReturnValue(of(crearArchivo('Préstamos.xlsx'))),
      obtenerReporteDevoluciones: vi.fn().mockReturnValue(of(crearArchivo('Devoluciones.xlsx'))),
      guardarArchivoEnNavegador: vi.fn(),
      extraerMensajeError: vi.fn().mockResolvedValue('Error de prueba del servidor')
    };

    await TestBed.configureTestingModule({
      imports: [ReporteComponent],
      providers: [{ provide: ReportesService, useValue: reportesServiceMock }]
    }).compileComponents();

    fixture = TestBed.createComponent(ReporteComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('debe crearse y renderizar las 4 tarjetas de reportes', () => {
    expect(component).toBeTruthy();
    const cards = fixture.nativeElement.querySelectorAll('.reporte-card');
    expect(cards.length).toBe(4);
  });

  it('debe descargar el reporte de Catálogo de libros y mostrar confirmación', () => {
    component.descargarCatalogoLibros();

    expect(reportesServiceMock.obtenerReporteCatalogoLibros).toHaveBeenCalledTimes(1);
    expect(reportesServiceMock.guardarArchivoEnNavegador).toHaveBeenCalledWith(
      expect.objectContaining({ nombreArchivo: 'Catálogo de libros.xlsx' })
    );
    expect(component.loadingCatalogo).toBe(false);
    expect(component.successMessage).toContain('Catálogo de libros.xlsx');
    expect(component.errorMessage).toBeNull();
  });

  it('debe descargar el reporte de Ejemplares', () => {
    component.descargarEjemplares();

    expect(reportesServiceMock.obtenerReporteEjemplares).toHaveBeenCalledTimes(1);
    expect(reportesServiceMock.guardarArchivoEnNavegador).toHaveBeenCalledWith(
      expect.objectContaining({ nombreArchivo: 'Ejemplares.xlsx' })
    );
    expect(component.loadingEjemplares).toBe(false);
    expect(component.successMessage).toContain('Ejemplares.xlsx');
  });

  it('debe permitir descargar Préstamos sin rango de fechas (opcional)', () => {
    component.descargarPrestamos();

    expect(reportesServiceMock.obtenerReportePrestamos).toHaveBeenCalledWith(undefined);
    expect(reportesServiceMock.guardarArchivoEnNavegador).toHaveBeenCalledWith(
      expect.objectContaining({ nombreArchivo: 'Préstamos.xlsx' })
    );
  });

  it('debe enviar solo los límites presentes en Préstamos y Devoluciones', () => {
    component.filtroPrestamosForm.setValue({ desde: '2026-01-01', hasta: '' });
    component.descargarPrestamos();
    expect(reportesServiceMock.obtenerReportePrestamos).toHaveBeenCalledWith({ desde: '2026-01-01' });

    component.filtroDevolucionesForm.setValue({ desde: '2026-02-01', hasta: '2026-02-28' });
    component.descargarDevoluciones();
    expect(reportesServiceMock.obtenerReporteDevoluciones).toHaveBeenCalledWith({
      desde: '2026-02-01',
      hasta: '2026-02-28'
    });
  });

  it('debe bloquear la descarga cuando "desde" es posterior a "hasta"', () => {
    component.filtroPrestamosForm.setValue({ desde: '2026-06-15', hasta: '2026-06-01' });
    expect(component.filtroPrestamosForm.invalid).toBe(true);
    expect(component.filtroPrestamosForm.errors?.['rangoInvalido']).toBe(true);

    component.descargarPrestamos();

    expect(reportesServiceMock.obtenerReportePrestamos).not.toHaveBeenCalled();
    expect(component.errorMessage).toContain('Préstamos');

    component.filtroDevolucionesForm.setValue({ desde: '2026-06-20', hasta: '2026-06-10' });
    component.descargarDevoluciones();

    expect(reportesServiceMock.obtenerReporteDevoluciones).not.toHaveBeenCalled();
    expect(component.errorMessage).toContain('Devoluciones');
  });

  it('debe limpiar los filtros de fechas correctamente', () => {
    component.filtroPrestamosForm.setValue({ desde: '2026-01-01', hasta: '2026-01-31' });
    expect(component.tieneFiltro(component.filtroPrestamosForm)).toBe(true);

    component.limpiarFiltroPrestamos();
    expect(component.tieneFiltro(component.filtroPrestamosForm)).toBe(false);
    expect(component.filtroPrestamosForm.value).toEqual({ desde: '', hasta: '' });
  });

  it('debe mostrar el mensaje de error si falla la descarga desde el backend', async () => {
    const httpError = new HttpErrorResponse({ status: 403, statusText: 'Forbidden' });
    reportesServiceMock.obtenerReporteDevoluciones.mockReturnValueOnce(throwError(() => httpError));
    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

    component.descargarDevoluciones();
    await Promise.resolve();

    expect(reportesServiceMock.extraerMensajeError).toHaveBeenCalled();
    expect(component.loadingDevoluciones).toBe(false);
    expect(component.errorMessage).toContain('Error de prueba del servidor');
    consoleSpy.mockRestore();
  });
});
