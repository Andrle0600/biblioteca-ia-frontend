import { Injectable } from '@angular/core';
import { API_BASE_URL } from './api-config';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Ejemplar, EstadoEjemplar, Ubicacion } from '@app/models/ejemplar.model';

@Injectable({
  providedIn: 'root'
})
export class EjemplaresService {
  private apiUrl = `${API_BASE_URL}/ejemplares`;
  private ubicacionesUrl = `${API_BASE_URL}/ubicaciones`;

  constructor(private http: HttpClient) { }

  getEjemplares(): Observable<Ejemplar[]> {
    return this.http.get<Ejemplar[]>(this.apiUrl);
  }

  getEjemplar(id: number): Observable<Ejemplar> {
    return this.http.get<Ejemplar>(`${this.apiUrl}/${id}`);
  }

  getUbicaciones(): Observable<Ubicacion[]> {
    return this.http.get<Ubicacion[]>(this.ubicacionesUrl);
  }

  crearEjemplar(ejemplar: Ejemplar): Observable<Ejemplar> {
    const payload = {
      codigoEjemplar: ejemplar.codigoEjemplar,
      estado: ejemplar.estado,
      libro: ejemplar.libroId ? { id: ejemplar.libroId } : null,
      ubicacion: ejemplar.ubicacionId ? { id: ejemplar.ubicacionId } : null
    };

    return this.http.post<Ejemplar>(this.apiUrl, payload);
  }

  actualizarEjemplar(ejemplar: Ejemplar): Observable<Ejemplar> {
    const payload = {
      id: ejemplar.id,
      codigoEjemplar: ejemplar.codigoEjemplar,
      estado: ejemplar.estado,
      libro: ejemplar.libro ? { id: ejemplar.libro.id } : (ejemplar.libroId ? { id: ejemplar.libroId } : null),
      ubicacion: ejemplar.ubicacionId ? { id: ejemplar.ubicacionId } : null
    };

    return this.http.put<Ejemplar>(`${this.apiUrl}/${ejemplar.id}`, payload);
  }

  eliminarEjemplar(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }

  getEjemplaresPorLibro(libroId: number): Observable<Ejemplar[]> {
    return this.http.get<Ejemplar[]>(`${this.apiUrl}/libro/${libroId}`);
  }

  getEstadosDesdeApi(): Observable<EstadoEjemplar[]> {
    return this.http.get<EstadoEjemplar[]>(`${this.apiUrl}/estados`);
  }

  getEjemplaresDisponibles(): Observable<Ejemplar[]> {
    return this.http.get<Ejemplar[]>(`${this.apiUrl}/disponibles`);
  }

  getEjemplaresDisponiblesPorLibro(libroId: number): Observable<Ejemplar[]> {
    return this.http.get<Ejemplar[]>(`${this.apiUrl}/disponibles-por-libro/${libroId}`);
  }

  existeEjemplarDisponiblePorLibro(libroId: number): Observable<boolean> {
    return this.http.get<boolean>(`${this.apiUrl}/existe-disponible-por-libro/${libroId}`);
  }

  getUbicacionesDeEjemplares(): Observable<Ubicacion[]> {
    return this.http.get<Ubicacion[]>(`${this.apiUrl}/ubicaciones`);
  }

  getEstados(): EstadoEjemplar[] {
    return Object.values(EstadoEjemplar);
  }
}
