import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { API_BASE_URL } from './api-config';
import { Danio } from '@app/models/danio.model';

@Injectable({
  providedIn: 'root'
})
export class DaniosService {
  private readonly apiUrl = `${API_BASE_URL}/danios`;

  constructor(private http: HttpClient) {}

  getDanios(): Observable<Danio[]> {
    return this.http.get<Danio[]>(this.apiUrl);
  }

  getDanio(id: number): Observable<Danio> {
    return this.http.get<Danio>(`${this.apiUrl}/${id}`);
  }

  getDanioPorDevolucion(devolucionId: number): Observable<Danio> {
    return this.http.get<Danio>(`${this.apiUrl}/devolucion/${devolucionId}`);
  }
}
