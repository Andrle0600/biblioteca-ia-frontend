import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { API_BASE_URL } from './api-config';
import { InteraccionChat, RespuestaChat } from '@app/models/chat.model';

@Injectable({ providedIn: 'root' })
export class ChatService {
  private readonly http = inject(HttpClient);

  obtenerHistorial(): Observable<InteraccionChat[]> {
    return this.http.get<InteraccionChat[]>(`${API_BASE_URL}/chat/historial`, {
      params: { limite: '30' },
    });
  }

  enviarMensaje(mensaje: string): Observable<RespuestaChat> {
    return this.http.post<RespuestaChat>(`${API_BASE_URL}/chat/mensaje`, { mensaje: mensaje.trim() });
  }
}
