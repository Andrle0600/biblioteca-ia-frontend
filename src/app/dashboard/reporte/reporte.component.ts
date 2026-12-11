import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AbstractControl, FormBuilder, FormGroup, ReactiveFormsModule, ValidationErrors } from '@angular/forms';
import { finalize, Observable } from 'rxjs';
import { ArchivoReporte, FiltroFechasReporte } from '@app/models/reporte.model';
import { ReportesService } from '@app/services/reportes.service';

type TipoReporte = 'catalogo' | 'ejemplares' | 'prestamos' | 'devoluciones';

@Component({
  selector: 'app-reporte',
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './reporte.component.html',
  styleUrl: './reporte.component.scss'
})
export class ReporteComponent {
  filtroPrestamosForm: FormGroup;
  filtroDevolucionesForm: FormGroup;

  loadingCatalogo = false;
  loadingEjemplares = false;
  loadingPrestamos = false;
  loadingDevoluciones = false;

  successMessage: string | null = null;
  errorMessage: string | null = null;

  constructor(
    private fb: FormBuilder,
    private reportesService: ReportesService
  ) {
    this.filtroPrestamosForm = this.crearFormularioRango();
    this.filtroDevolucionesForm = this.crearFormularioRango();
  }

  private crearFormularioRango(): FormGroup {
    return this.fb.group(
      {
        desde: [''],
        hasta: ['']
      },
      { validators: this.rangoFechasValidator }
    );
  }

  rangoFechasValidator = (group: AbstractControl): ValidationErrors | null => {
    const desde = (group.get('desde')?.value ?? '').trim();
    const hasta = (group.get('hasta')?.value ?? '').trim();

    if (desde && hasta && desde > hasta) {
      return { rangoInvalido: true };
    }
    return null;
  };

  limpiarMensajes(): void {
    this.successMessage = null;
    this.errorMessage = null;
  }

  limpiarFiltroPrestamos(): void {
    this.filtroPrestamosForm.reset({ desde: '', hasta: '' });
  }

  limpiarFiltroDevoluciones(): void {
    this.filtroDevolucionesForm.reset({ desde: '', hasta: '' });
  }

  tieneFiltro(form: FormGroup): boolean {
    const desde = (form.get('desde')?.value ?? '').trim();
    const hasta = (form.get('hasta')?.value ?? '').trim();
    return Boolean(desde || hasta);
  }

  descargarCatalogoLibros(): void {
    this.ejecutarDescarga(
      'catalogo',
      'Catálogo de libros',
      this.reportesService.obtenerReporteCatalogoLibros()
    );
  }

  descargarEjemplares(): void {
    this.ejecutarDescarga(
      'ejemplares',
      'Ejemplares',
      this.reportesService.obtenerReporteEjemplares()
    );
  }

  descargarPrestamos(): void {
    if (this.filtroPrestamosForm.invalid) {
      this.filtroPrestamosForm.markAllAsTouched();
      this.successMessage = null;
      this.errorMessage = 'La fecha "Desde" no puede ser posterior a la fecha "Hasta" en el reporte de Préstamos.';
      return;
    }

    const filtro = this.construirFiltroFechas(this.filtroPrestamosForm);
    this.ejecutarDescarga(
      'prestamos',
      'Préstamos',
      this.reportesService.obtenerReportePrestamos(filtro)
    );
  }

  descargarDevoluciones(): void {
    if (this.filtroDevolucionesForm.invalid) {
      this.filtroDevolucionesForm.markAllAsTouched();
      this.successMessage = null;
      this.errorMessage = 'La fecha "Desde" no puede ser posterior a la fecha "Hasta" en el reporte de Devoluciones.';
      return;
    }

    const filtro = this.construirFiltroFechas(this.filtroDevolucionesForm);
    this.ejecutarDescarga(
      'devoluciones',
      'Devoluciones',
      this.reportesService.obtenerReporteDevoluciones(filtro)
    );
  }

  private construirFiltroFechas(form: FormGroup): FiltroFechasReporte | undefined {
    const desde = (form.get('desde')?.value ?? '').trim();
    const hasta = (form.get('hasta')?.value ?? '').trim();

    if (!desde && !hasta) {
      return undefined;
    }

    const filtro: FiltroFechasReporte = {};
    if (desde) {
      filtro.desde = desde;
    }
    if (hasta) {
      filtro.hasta = hasta;
    }
    return filtro;
  }

  private ejecutarDescarga(
    tipo: TipoReporte,
    nombreReporte: string,
    peticion$: Observable<ArchivoReporte>
  ): void {
    this.limpiarMensajes();
    this.actualizarEstadoCarga(tipo, true);

    peticion$
      .pipe(finalize(() => this.actualizarEstadoCarga(tipo, false)))
      .subscribe({
        next: (archivo) => {
          this.reportesService.guardarArchivoEnNavegador(archivo);
          this.successMessage = `El reporte de ${nombreReporte} (${archivo.nombreArchivo}) se ha descargado con éxito.`;
        },
        error: async (error: unknown) => {
          console.error(`Error al descargar el reporte de ${nombreReporte}`, error);
          const detalle = await this.reportesService.extraerMensajeError(
            error,
            `Ocurrió un error al generar el reporte de ${nombreReporte}.`
          );
          this.errorMessage = `No se pudo descargar el reporte de ${nombreReporte}: ${detalle}`;
        }
      });
  }

  private actualizarEstadoCarga(tipo: TipoReporte, cargando: boolean): void {
    switch (tipo) {
      case 'catalogo':
        this.loadingCatalogo = cargando;
        break;
      case 'ejemplares':
        this.loadingEjemplares = cargando;
        break;
      case 'prestamos':
        this.loadingPrestamos = cargando;
        break;
      case 'devoluciones':
        this.loadingDevoluciones = cargando;
        break;
    }
  }
}
