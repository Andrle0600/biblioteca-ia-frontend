import { Component, DestroyRef, Input, OnChanges, inject, signal } from '@angular/core';
import { Subscription } from 'rxjs';
import { LibroConPortada, PortadasService } from '@app/services/portadas.service';

@Component({
  selector: 'app-portada',
  template: `
    @if (url()) {
      <img [src]="url()" [alt]="libro.titulo" loading="lazy" decoding="async"
        [title]="referencia() ? 'Portada de referencia de otra edición' : libro.titulo"
        (error)="intentarOtraFuente()" (load)="comprobarImagen($event)" />
    } @else {
      <div class="sin-portada" role="img" [attr.aria-label]="'Portada no disponible: ' + libro.titulo">
        <i class="bi bi-book" aria-hidden="true"></i>
        <span>{{ cargando() ? 'Buscando portada…' : 'Portada no disponible' }}</span>
      </div>
    }
  `,
  styles: `
    :host { display: block; width: 100%; min-height: 200px; height: 300px; background: #f8f9fa; }
    img { display: block; width: 100%; height: 100%; object-fit: contain; }
    .sin-portada { min-height: inherit; height: 100%; display: flex; flex-direction: column;
      gap: .75rem; justify-content: center; align-items: center; color: #6c757d; font-size: .85rem; }
    .sin-portada i { font-size: 2rem; }
  `,
})
export class PortadaComponent implements OnChanges {
  @Input({ required: true }) libro!: LibroConPortada;
  readonly url = signal<string | null>(null);
  readonly cargando = signal(false);
  readonly referencia = signal(false);
  private readonly portadas = inject(PortadasService);
  private consulta?: Subscription;
  private intentoIsbn = false;
  private intentoBusqueda = false;

  constructor() {
    inject(DestroyRef).onDestroy(() => this.consulta?.unsubscribe());
  }

  ngOnChanges(): void {
    this.consulta?.unsubscribe();
    this.intentoBusqueda = false;
    this.referencia.set(false);
    this.cargando.set(false);
    const configurada = this.portadas.urlConfigurada(this.libro);
    this.intentoIsbn = !configurada;
    this.url.set(configurada || this.portadas.urlPorIsbn(this.libro));
    if (!this.url()) this.intentarOtraFuente();
  }

  intentarOtraFuente(): void {
    if (!this.intentoIsbn) {
      this.intentoIsbn = true;
      const isbn = this.portadas.urlPorIsbn(this.libro);
      if (isbn && isbn !== this.url()) {
        this.url.set(isbn);
        return;
      }
    }
    this.url.set(null);
    if (this.intentoBusqueda) return;
    this.intentoBusqueda = true;
    this.cargando.set(true);
    this.consulta = this.portadas.buscarPorTitulo(this.libro).subscribe(url => {
      this.cargando.set(false);
      this.referencia.set(!!url);
      this.url.set(url);
    });
  }

  comprobarImagen(event: Event): void {
    const image = event.target as HTMLImageElement;
    if (image.naturalWidth <= 1) this.intentarOtraFuente();
  }
}
