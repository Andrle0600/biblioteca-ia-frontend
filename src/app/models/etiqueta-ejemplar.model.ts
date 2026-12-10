import { Ejemplar } from './ejemplar.model';

export const ISBN_NO_REGISTRADO = 'No registrado';

export interface EtiquetaEjemplar {
  codigoEjemplar: string;
  titulo: string;
  isbn: string | null;
  estante: string;
  posicion: string;
}

export function mapearEjemplarAEtiqueta(ejemplar: Ejemplar): EtiquetaEjemplar {
  if (!ejemplar?.libro || !ejemplar?.ubicacion) {
    throw new Error('Faltan datos del ejemplar para generar la etiqueta.');
  }

  const isbnCrudo = ejemplar.libro.isbn;
  const isbn =
    typeof isbnCrudo === 'string' && isbnCrudo.trim().length > 0
      ? isbnCrudo
      : ISBN_NO_REGISTRADO;

  return {
    codigoEjemplar: ejemplar.codigoEjemplar,
    titulo: ejemplar.libro.titulo,
    isbn,
    estante: ejemplar.ubicacion.estante,
    posicion: ejemplar.ubicacion.posicion
  };
}
