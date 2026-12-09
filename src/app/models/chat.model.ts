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
  rolMensaje: 'usuario' | 'asistente_llm';
  contenido: string;
  fechaHora: string;
}
