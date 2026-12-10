import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { API_BASE_URL } from './api-config';
import { Devolucion, DevolucionRequest } from '@app/models/devolucion.model';

@Injectable({
  providedIn: 'root'
})
export class DevolucionesService {
  private readonly apiUrl = `${API_BASE_URL}/devoluciones`;

  constructor(private http: HttpClient) {}

  getDevoluciones(): Observable<Devolucion[]> {
    return this.http.get<Devolucion[]>(this.apiUrl);
  }

  getDevolucionesPendientes(): Observable<Devolucion[]> {
    return this.http.get<Devolucion[]>(`${this.apiUrl}/pendientes`);
  }

  getDevolucionesAtrasadas(): Observable<Devolucion[]> {
    return this.http.get<Devolucion[]>(`${this.apiUrl}/atrasadas`);
  }

  getDevolucionPorReserva(reservaId: number): Observable<Devolucion> {
    return this.http.get<Devolucion>(`${this.apiUrl}/reserva/${reservaId}`);
  }

  getPendientePorCodigoEjemplar(codigoEjemplar: string): Observable<Devolucion> {
    return this.http.get<Devolucion>(`${this.apiUrl}/pendientes/codigo/${encodeURIComponent(codigoEjemplar)}`);
  }

  registrarDevolucion(reservaId: number, request: DevolucionRequest): Observable<Devolucion> {
    const payload: DevolucionRequest = {
      conforme: request.conforme,
      descripcionDanio: request.descripcionDanio ?? null,
      grave: request.grave ?? false
    };
    return this.http.post<Devolucion>(`${this.apiUrl}/registrar/${reservaId}`, payload);
  }

  registrarDevolucionConforme(reservaId: number): Observable<Devolucion> {
    return this.registrarDevolucion(reservaId, {
      conforme: true,
      descripcionDanio: null,
      grave: false
    });
  }

  registrarDevolucionConDanio(reservaId: number, descripcionDanio: string, grave: boolean): Observable<Devolucion> {
    return this.registrarDevolucion(reservaId, {
      conforme: false,
      descripcionDanio,
      grave
    });
  }
}
