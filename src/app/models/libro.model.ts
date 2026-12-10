import { Ejemplar } from './ejemplar.model';

export interface LibroResumen {
  id: number;
  titulo: string;
  autor: string | null;
  isbn: string | null;
  editorial: string | null;
  genero: string | null;
  fechaPublicacion: string | null;
  descripcion: string | null;
  imagenUrl: string | null;
  slug: string | null;
}

export interface LibroRequest {
  id?: number | null;
  titulo: string;
  autor?: string | null;
  isbn?: string | null;
  editorial?: string | null;
  genero?: string | null;
  fechaPublicacion?: string | null;
  descripcion?: string | null;
  imagenUrl?: string | null;
  slug?: string | null;
}

export interface Libro {
  id?: number;
  titulo: string;
  autor: string;
  isbn: string;
  editorial: string;
  genero: string;
  fechaPublicacion: string;
  descripcion: string;
  imagenUrl: string;
  slug?: string;
  ejemplares?: Ejemplar[];
}
