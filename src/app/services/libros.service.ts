import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, map, switchMap, throwError } from 'rxjs';
import { API_BASE_URL } from './api-config';
import { Libro } from '@app/models/libro.model';
import { Ejemplar } from '@app/models/ejemplar.model';

@Injectable({
  providedIn: 'root'
})
export class LibrosService {
  private apiUrl = `${API_BASE_URL}/libros`;

  constructor(private http: HttpClient) { }

  getLibros(): Observable<Libro[]> {
    return this.http.get<Libro[]>(this.apiUrl);
  }

  getLibro(id: number): Observable<Libro> {
    return this.http.get<Libro>(`${this.apiUrl}/${id}`);
  }

  getEjemplaresDisponibles(libroId: number): Observable<Ejemplar[]> {
    return this.http.get<Ejemplar[]>(`${this.apiUrl}/${libroId}/ejemplares/disponibles`);
  }

  crearLibro(libro: Libro): Observable<Libro> {
    return this.http.post<Libro>(this.apiUrl, libro);
  }

  actualizarLibro(libro: any): Observable<any> {
    return this.http.put(`${this.apiUrl}/${libro.id}`, libro);
  }

  eliminarLibro(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }

  buscarLibros(termino: string): Observable<Libro[]> {
    return this.http.get<Libro[]>(`${this.apiUrl}/buscar?nombreLibro=${termino}`);
  }

  getEditoriales(): Observable<string[]> {
    return this.http.get<string[]>(`${this.apiUrl}/editoriales`);
  }

  getGeneros(): Observable<string[]> {
    return this.http.get<string[]>(`${this.apiUrl}/generos`);
  }

  getDetallePorSlug(slug: string): Observable<{ libro: any; ejemplaresDisponibles: any[] }> {
    return this.getLibros().pipe(
      switchMap(libros => {
        const libro = libros.find(libro => libro.slug === slug);
        if (libro?.id == null) {
          return throwError(() => new Error('Libro no encontrado'));
        }
        return this.getEjemplaresDisponibles(libro.id).pipe(
          map(ejemplaresDisponibles => ({ libro, ejemplaresDisponibles }))
        );
      })
    );
  }

  getLibrosFiltrados(titulo: string, editorial: string, genero: string, orden: string): Observable<Libro[]> {
    const params = new HttpParams()
      .set('titulo', titulo || '')
      .set('editorial', editorial || '')
      .set('genero', genero || '')
      .set('orden', orden || 'asc');

    return this.http.get<Libro[]>(`${this.apiUrl}/filtrar`, { params });
  }

}
