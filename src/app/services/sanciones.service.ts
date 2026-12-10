import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { API_BASE_URL } from './api-config';
import { EstadoSancionUsuario, Sancion } from '@app/models/sancion.model';

@Injectable({
  providedIn: 'root'
})
export class SancionesService {
  private readonly apiUrl = `${API_BASE_URL}/sanciones`;

  constructor(private http: HttpClient) {}

  getSancionesPendientes(): Observable<Sancion[]> {
    return this.http.get<Sancion[]>(`${this.apiUrl}/pendientes`);
  }

  getPendientesPorUsuario(usuarioId: number): Observable<Sancion[]> {
    return this.http.get<Sancion[]>(`${this.apiUrl}/usuario/${usuarioId}/pendientes`);
  }

  getEstadoPorUsuario(usuarioId: number): Observable<EstadoSancionUsuario> {
    return this.http.get<EstadoSancionUsuario>(`${this.apiUrl}/usuario/${usuarioId}/estado`);
  }

  getMiEstado(): Observable<EstadoSancionUsuario> {
    return this.http.get<EstadoSancionUsuario>(`${this.apiUrl}/mi-estado`);
  }

  cumplirSancion(id: number): Observable<Sancion> {
    return this.http.put<Sancion>(`${this.apiUrl}/${id}/cumplir`, {});
  }
}
