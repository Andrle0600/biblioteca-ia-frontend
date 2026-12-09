import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, catchError, map, of, shareReplay, timeout } from 'rxjs';
import { API_BASE_URL } from './api-config';

export interface LibroConPortada {
  titulo: string;
  autor?: string | null;
  isbn?: string | null;
  imagenUrl?: string | null;
}

interface ResultadoPortadas {
  docs: { cover_i?: number; author_name?: string[] }[];
}

@Injectable({ providedIn: 'root' })
export class PortadasService {
  private readonly http = inject(HttpClient);
  private readonly busquedas = new Map<string, Observable<string | null>>();

  urlConfigurada(libro: LibroConPortada): string | null {
    if (!libro.imagenUrl?.trim()) return null;
    try {
      const url = new URL(libro.imagenUrl.trim(), new URL(API_BASE_URL).origin);
      return ['http:', 'https:'].includes(url.protocol) ? url.href : null;
    } catch {
      return null;
    }
  }

  urlPorIsbn(libro: LibroConPortada): string | null {
    const isbn = (libro.isbn || '').replace(/[\s-]/g, '').toUpperCase();
    return /^(\d{13}|\d{9}[\dX])$/.test(isbn)
      ? `https://covers.openlibrary.org/b/isbn/${isbn}-L.jpg?default=false`
      : null;
  }

  buscarPorTitulo(libro: LibroConPortada): Observable<string | null> {
    const titulo = this.normalizar(libro.titulo).replace(/[^a-z0-9\s]/g, ' ').trim();
    const autor = this.normalizar(libro.autor || '').replace(/[^a-z0-9\s]/g, ' ').trim();
    if (!titulo || !autor) return of(null);
    const key = `${titulo}|${autor}`;
    const previa = this.busquedas.get(key);
    if (previa) return previa;
    const apellido = autor.split(/\s+/).at(-1);
    const busqueda = this.http.get<ResultadoPortadas>('https://openlibrary.org/search.json', {
      params: {
        q: `title:${titulo} author:${apellido}`,
        fields: 'title,author_name,cover_i',
        limit: '5',
        lang: 'es',
      },
    }).pipe(
      timeout(10000),
      map(resultado => {
        const coincidencia = resultado.docs.find(doc => doc.cover_i &&
          doc.author_name?.some(nombre => this.normalizar(nombre).includes(autor)));
        return coincidencia?.cover_i
          ? `https://covers.openlibrary.org/b/id/${coincidencia.cover_i}-L.jpg?default=false`
          : null;
      }),
      catchError(() => {
        this.busquedas.delete(key);
        return of(null);
      }),
      shareReplay({ bufferSize: 1, refCount: false }),
    );
    this.busquedas.set(key, busqueda);
    return busqueda;
  }

  private normalizar(texto: string): string {
    return texto.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
  }
}
