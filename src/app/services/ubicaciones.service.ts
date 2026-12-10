import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { API_BASE_URL } from './api-config';
import { Ubicacion, UbicacionRequest } from '@app/models/ejemplar.model';

@Injectable({
  providedIn: 'root'
})
export class UbicacionesService {
  private readonly apiUrl = `${API_BASE_URL}/ubicaciones`;

  constructor(private http: HttpClient) {}

  getUbicaciones(): Observable<Ubicacion[]> {
    return this.http.get<Ubicacion[]>(this.apiUrl);
  }

  getUbicacion(id: number): Observable<Ubicacion> {
    return this.http.get<Ubicacion>(`${this.apiUrl}/${id}`);
  }

  crearUbicacion(request: UbicacionRequest): Observable<Ubicacion> {
    return this.http.post<Ubicacion>(this.apiUrl, request);
  }

  actualizarUbicacion(id: number, request: UbicacionRequest): Observable<Ubicacion> {
    const payload: UbicacionRequest = { ...request, id };
    return this.http.put<Ubicacion>(`${this.apiUrl}/${id}`, payload);
  }

  eliminarUbicacion(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}
