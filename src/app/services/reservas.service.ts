import { Injectable } from '@angular/core';
import { API_BASE_URL } from './api-config';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { CrearReservaParams, Reserva } from '@app/models/reserva.model';

@Injectable({
  providedIn: 'root'
})
export class ReservasService {

  private apiUrl = `${API_BASE_URL}/reservas`;

  constructor(private http: HttpClient) { }

  getReservas(): Observable<Reserva[]> {
    return this.http.get<Reserva[]>(this.apiUrl);
  }

  crearReserva(reservaData: CrearReservaParams): Observable<Reserva> {
    return this.http.post<Reserva>(`${this.apiUrl}/crear`, null, {
      params: new HttpParams()
        .set('usuarioId', reservaData.usuarioId.toString())
        .set('ejemplarId', reservaData.ejemplarId.toString())
        .set('fechaRecojo', reservaData.fechaRecojo)
    });
  }

  getReservasPendientes(q?: string): Observable<Reserva[]> {
    const trimmed = q?.trim();
    if (trimmed) {
      return this.http.get<Reserva[]>(`${this.apiUrl}/pendientes`, {
        params: new HttpParams().set('q', trimmed)
      });
    }
    return this.http.get<Reserva[]>(`${this.apiUrl}/pendientes`);
  }

  getReservasEntregadas(): Observable<Reserva[]> {
    return this.http.get<Reserva[]>(`${this.apiUrl}/entregadas`);
  }

  getReservasAtrasadas(): Observable<Reserva[]> {
    return this.http.get<Reserva[]>(`${this.apiUrl}/atrasadas`);
  }

  getReservasRecientes(): Observable<Reserva[]> {
    return this.http.get<Reserva[]>(`${this.apiUrl}/recientes`);
  }

  getReservaPendientePorCodigo(codigoEjemplar: string): Observable<Reserva> {
    return this.http.get<Reserva>(`${this.apiUrl}/pendientes/${encodeURIComponent(codigoEjemplar)}`);
  }

  getMisReservas(): Observable<Reserva[]> {
    return this.http.get<Reserva[]>(`${this.apiUrl}/mis-reservas`);
  }

  getReservasPorUsuario(usuarioId: number): Observable<Reserva[]> {
    return this.http.get<Reserva[]>(`${this.apiUrl}/usuario/${usuarioId}`);
  }

  entregarReserva(id: number): Observable<Reserva> {
    return this.http.put<Reserva>(`${this.apiUrl}/${id}/entregar`, {});
  }

  cancelarReserva(id: number): Observable<Reserva> {
    return this.http.put<Reserva>(`${this.apiUrl}/${id}/cancelar`, {});
  }

  /**
   * @deprecated Endpoint `PUT /api/reservas/{id}` eliminado en backend v3.
   * Usar `entregarReserva(id)` o `DevolucionesService.registrarDevolucion(reservaId, request)` al adaptar la UI.
   */
  actualizarReserva(reserva: Reserva): Observable<Reserva> {
    return this.http.put<Reserva>(`${this.apiUrl}/${reserva.id}`, reserva);
  }
}
