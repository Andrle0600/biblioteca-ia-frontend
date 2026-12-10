// src/app/services/usuarios.service.ts
import { Injectable } from '@angular/core';
import { API_BASE_URL } from './api-config';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { AptitudReserva, Usuario } from '@app/models/usuario.model';

@Injectable({
  providedIn: 'root'
})
export class UsuariosService {
  private apiUrl = `${API_BASE_URL}/usuarios`;

  constructor(private http: HttpClient) {}

  getUsuarios(): Observable<Usuario[]> {
    return this.http.get<Usuario[]>(this.apiUrl);
  }

  getUsuario(id: number): Observable<Usuario> {
    return this.http.get<Usuario>(`${this.apiUrl}/${id}`);
  }

  desactivarUsuario(id: number): Observable<void> {
    return this.http.put<void>(`${this.apiUrl}/${id}/desactivar`, {});
  }

  activarUsuario(id: number): Observable<void> {
    return this.http.put<void>(`${this.apiUrl}/${id}/activar`, {});
  }

  buscarUsuarios(termino: string): Observable<Usuario[]> {
    return this.http.get<Usuario[]>(`${this.apiUrl}/buscar`, {
      params: { q: termino }
    });
  }

  getLectores(q = ''): Observable<Usuario[]> {
    return this.http.get<Usuario[]>(`${this.apiUrl}/lectores`, {
      params: { q }
    });
  }

  buscarPorDni(dni: string): Observable<Usuario> {
    return this.http.get<Usuario>(`${this.apiUrl}/dni/${encodeURIComponent(dni)}`);
  }

  esAptoParaReserva(id: number): Observable<AptitudReserva> {
    return this.http.get<AptitudReserva>(`${this.apiUrl}/${id}/apto-reserva`);
  }
}
