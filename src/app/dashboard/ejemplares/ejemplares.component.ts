import { Component, OnInit } from '@angular/core';
import { finalize } from 'rxjs';
import { EjemplaresService } from '@app/services/ejemplares.service';
import { LibrosService } from '@app/services/libros.service';
import { AuthService } from '@app/services/auth.service';
import { EtiquetaPdfService } from '@app/services/etiqueta-pdf.service';
import { Ejemplar, EstadoEjemplar, Ubicacion } from '@app/models/ejemplar.model';
import { mapearEjemplarAEtiqueta } from '@app/models/etiqueta-ejemplar.model';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { EstanteSelectorComponent } from './estante-selector/estante-selector.component';

@Component({
  selector: 'app-ejemplares',
  imports: [CommonModule, FormsModule, EstanteSelectorComponent],
  templateUrl: './ejemplares.component.html',
  styleUrl: './ejemplares.component.scss'
})
export class EjemplaresComponent implements OnInit {
  ejemplares: Ejemplar[] = [];
  libros: any[] = [];
  ubicaciones: Ubicacion[] = [];
  estados = Object.values(EstadoEjemplar);

  // Para el formulario de creación
  nuevoEjemplar: Ejemplar = {
    codigoEjemplar: '',
    estado: EstadoEjemplar.DISPONIBLE,
    ubicacionId: null,
    libroId: null
  };

  // Para el formulario de edición
  ejemplarEditando: Ejemplar | null = null;

  // Estados de carga
  cargando = false;
  guardando = false;
  descargandoEtiquetas = new Set<number>();

  constructor(
    private ejemplaresService: EjemplaresService,
    private librosService: LibrosService,
    private modalService: NgbModal,
    private etiquetaPdfService: EtiquetaPdfService,
    public authService: AuthService
  ) { }

  ngOnInit(): void {
    this.cargarDatos();
  }

  cargarDatos(): void {
    this.cargando = true;
    this.ejemplaresService.getEjemplares().subscribe({
      next: (data) => {
        this.ejemplares = data;
        this.cargando = false;
      },
      error: (err) => {
        console.error('Error al cargar ejemplares', err);
        this.cargando = false;
      }
    });

    this.librosService.getLibros().subscribe({
      next: (data) => {
        this.libros = data.sort((a, b) => a.titulo.localeCompare(b.titulo));
      },
      error: (err) => console.error('Error al cargar libros', err)
    });

    this.ejemplaresService.getUbicaciones().subscribe({
      next: (data) => {
        this.ubicaciones = data;
      },
      error: (err) => console.error('Error al cargar ubicaciones', err)
    });
  }

  abrirModalCrear(modal: any): void {
    this.nuevoEjemplar = {
      codigoEjemplar: '',
      estado: EstadoEjemplar.DISPONIBLE,
      ubicacionId: null,
      libroId: null
    };
    this.modalService.open(modal);
  }

  abrirModalEditar(modal: any, ejemplar: Ejemplar): void {
    this.ejemplarEditando = {
      ...ejemplar,
      ubicacionId: ejemplar.ubicacion?.id ?? null
    };
    this.modalService.open(modal);
  }

  crearEjemplar(): void {
    this.guardando = true;
    this.ejemplaresService.crearEjemplar(this.nuevoEjemplar).subscribe({
      next: () => {
        this.cargarDatos();
        this.modalService.dismissAll();
        this.guardando = false;
      },
      error: (err) => {
        console.error('Error al crear ejemplar', err);
        this.guardando = false;
      }
    });
  }

  actualizarEjemplar(): void {
    if (!this.ejemplarEditando) return;

    this.guardando = true;
    this.ejemplaresService.actualizarEjemplar(this.ejemplarEditando).subscribe({
      next: () => {
        this.cargarDatos();
        this.modalService.dismissAll();
        this.guardando = false;
      },
      error: (err) => {
        console.error('Error al actualizar ejemplar', err);
        this.guardando = false;
      }
    });
  }

  confirmarEliminacion(id: number): void {
    if (confirm('¿Está seguro de que desea eliminar este ejemplar?')) {
      this.ejemplaresService.eliminarEjemplar(id).subscribe({
        next: () => this.cargarDatos(),
        error: (err) => console.error('Error al eliminar ejemplar', err)
      });
    }
  }

  estaDescargandoEtiqueta(id: number | undefined): boolean {
    return id != null && this.descargandoEtiquetas.has(id);
  }

  descargarEtiqueta(ejemplar: Ejemplar): void {
    if (ejemplar.id == null || this.descargandoEtiquetas.has(ejemplar.id)) {
      return;
    }

    const tituloLibro = ejemplar.libro?.titulo ?? '';
    const mensajeConfirmacion = `¿Desea descargar la etiqueta para el ejemplar ${ejemplar.codigoEjemplar} del libro "${tituloLibro}"?`;
    if (!window.confirm(mensajeConfirmacion)) {
      return;
    }

    const id = ejemplar.id;
    this.descargandoEtiquetas.add(id);

    this.ejemplaresService
      .getEjemplar(id)
      .pipe(finalize(() => this.descargandoEtiquetas.delete(id)))
      .subscribe({
        next: (ejemplarCompleto) => {
          try {
            const etiqueta = mapearEjemplarAEtiqueta(ejemplarCompleto);
            const pdfBlob = this.etiquetaPdfService.generarPdf(etiqueta);
            this.descargarArchivoPdf(pdfBlob, `etiqueta-${etiqueta.codigoEjemplar.trim()}.pdf`);
          } catch (error: unknown) {
            const mensaje =
              error instanceof Error
                ? error.message
                : 'No se pudo generar la etiqueta del ejemplar.';
            window.alert(mensaje);
          }
        },
        error: () => {
          window.alert('No se pudo obtener el ejemplar para generar la etiqueta.');
        }
      });
  }

  private descargarArchivoPdf(blob: Blob, nombreArchivo: string): void {
    if (typeof window === 'undefined' || typeof document === 'undefined') {
      return;
    }

    const url = URL.createObjectURL(blob);
    try {
      const enlace = document.createElement('a');
      enlace.href = url;
      enlace.download = nombreArchivo;
      document.body.appendChild(enlace);
      enlace.click();
      document.body.removeChild(enlace);
    } finally {
      URL.revokeObjectURL(url);
    }
  }

  generarCodigo(): void {
    if (this.nuevoEjemplar.libroId == null) return;

    const libroId = Number(this.nuevoEjemplar.libroId);
    const libro = this.libros.find(lib => lib.id === libroId);

    if (!libro) return;

    const titulo = this.normalizar(libro.titulo);
    const abreviaturaTitulo = this.obtenerAbreviatura(titulo);

    // Filtro mejorado que verifica tanto libroId como el objeto libro
    const ejemplaresDelLibro = this.ejemplares.filter(e => {
      const idComparar = e.libroId !== undefined ? e.libroId : e.libro?.id;
      return idComparar === libro.id;
    });

    const numeroCorrelativo = (ejemplaresDelLibro.length + 1).toString().padStart(3, '0');
    const isbn = libro.isbn?.replace(/[^0-9]/g, '') || '00000';
    const isbnSegmento = isbn.slice(-5);

    this.nuevoEjemplar.codigoEjemplar = `${abreviaturaTitulo}-${isbnSegmento}-${numeroCorrelativo}`;
  }

  ubicacionLabel(ubicacion: Ubicacion | null | undefined): string {
    if (!ubicacion) return 'Sin ubicación';
    return `${ubicacion.estante} - ${ubicacion.posicion}`;
  }

  normalizar(texto: string): string {
    return texto
      .toLowerCase()
      .replace(/^(el|la|los|las)\s+/i, '')
      .replace(/[^a-zA-Z0-9 ]/g, '')
      .trim();
  }

  obtenerAbreviatura(texto: string): string {
    const palabras = texto.split(/\s+/);
    const abreviatura = palabras.map(p => {
      if (/^\d+$/.test(p)) return p;
      return p[0] || '';
    }).join('').substring(0, 5).toUpperCase();

    return abreviatura;
  }
}
