import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { API_BASE_URL } from './api-config';
import { ChatRequest, InteraccionChat, RespuestaChat } from '@app/models/chat.model';

@Injectable({ providedIn: 'root' })
export class ChatService {
  private readonly http = inject(HttpClient);

  obtenerHistorial(limite = 30): Observable<InteraccionChat[]> {
    return this.http.get<InteraccionChat[]>(`${API_BASE_URL}/chat/historial`, {
      params: { limite: limite.toString() },
    });
  }

  enviarMensaje(mensaje: string): Observable<RespuestaChat> {
    const payload: ChatRequest = { mensaje: mensaje.trim() };
    return this.http.post<RespuestaChat>(`${API_BASE_URL}/chat/mensaje`, payload);
  }

  regenerarEmbeddings(): Observable<string> {
    return this.http.post(`${API_BASE_URL}/chat/embeddings/regenerar`, null, {
      responseType: 'text',
    });
  }
}
