import { PortadaComponent } from '@app/shared/portada/portada.component';
import { Component, DestroyRef, OnInit, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { LibrosService } from '@app/services/libros.service';
import { RouterLink, Router, ActivatedRoute } from '@angular/router';
declare var bootstrap: any;
import { Libro } from '@app/models/libro.model';

@Component({
  selector: 'app-catalogo',
  imports: [CommonModule, ReactiveFormsModule, RouterLink, PortadaComponent],
  templateUrl: './catalogo.component.html',
  styleUrl: './catalogo.component.scss'
})
export class CatalogoComponent implements OnInit {
  private readonly destroyRef = inject(DestroyRef);
  libros: any[] = [];
  editoriales: string[] = [];
  generos: string[] = [];

  filtroForm!: FormGroup;

  constructor(private fb: FormBuilder, private librosService: LibrosService, private router: Router, private route: ActivatedRoute) { }

  ngOnInit(): void {
    this.filtroForm = this.fb.group({
      titulo: [''],
      editorial: [''],
      genero: [''],
      orden: ['asc']
    });

    this.cargarFiltros();

    this.route.queryParamMap.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(params => {
      const titulo = (params.get('titulo') || '').trim();
      this.filtroForm.patchValue({ titulo, editorial: '', genero: '', orden: 'asc' });
      if (titulo) this.filtrar();
      else this.cargarLibros();
    });
  }

  cargarFiltros(): void {
    this.librosService.getEditoriales().subscribe({
      next: (data) => this.editoriales = data,
      error: (err) => console.error('Error cargando editoriales', err)
    });

    this.librosService.getGeneros().subscribe({
      next: (data) => this.generos = data,
      error: (err) => console.error('Error cargando géneros', err)
    });
  }

  cargarLibros(): void {
    this.librosService.getLibros().subscribe({
      next: data => {
        this.libros = this.agregarDisponibles(data);
      },
      error: err => console.error('Error cargando libros', err)
    });
  }

  private agregarDisponibles(libros: any[]) {
    return libros.map(l => ({
      ...l,
      disponibles: l.ejemplares.filter((e: any) => e.estado === 'DISPONIBLE').length
    }));
  }


  filtrar() {
    const { titulo, editorial, genero, orden } = this.filtroForm.value;

    this.librosService.getLibrosFiltrados(titulo, editorial, genero, orden).subscribe(data => {
      // Inicializa con cero disponibles
      this.libros = data.map(libro => ({
        ...libro,
        disponibles: 0 // lo necesitaremos para que no sea undefined al inicio
      }));

      // Cargar ejemplares disponibles para cada libro
      this.libros.forEach(libro => {
        this.librosService.getEjemplaresDisponibles(libro.id).subscribe(ejemplares => {
          libro.disponibles = ejemplares.length; // <- CAMBIO IMPORTANTE
        });
      });
    });
  }

  irADetalle(slug: string, modalId: string): void {
    const modal = document.getElementById(modalId);
    if (modal) {
      const bsModal = bootstrap.Modal.getInstance(modal) || new bootstrap.Modal(modal);
      bsModal.hide();
    }
    setTimeout(() => {
      this.router.navigate(['/detalle', slug]);
    }, 300);
  }

}
