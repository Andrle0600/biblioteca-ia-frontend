import { UsuarioResumen } from './usuario.model';

export interface ChatRequest {
  mensaje: string;
}

export interface LibroSugerido {
  id: number;
  titulo: string;
  autor: string | null;
  genero: string | null;
  similitud: number;
}

export interface RespuestaChat {
  respuesta: string;
  librosSugeridos: LibroSugerido[];
}

export interface InteraccionChat {
  id: number;
  user?: UsuarioResumen;
  rolMensaje: 'usuario' | 'asistente_llm';
  contenido: string;
  fechaHora: string;
}
