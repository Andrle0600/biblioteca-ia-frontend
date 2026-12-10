import { Ejemplar, EstadoEjemplar } from './ejemplar.model';
import { ISBN_NO_REGISTRADO, mapearEjemplarAEtiqueta } from './etiqueta-ejemplar.model';

describe('mapearEjemplarAEtiqueta', () => {
  const crearEjemplarBase = (isbn: string | null): Ejemplar => ({
    id: 1,
    codigoEjemplar: 'LDLS-60113-001',
    estado: EstadoEjemplar.DISPONIBLE,
    ubicacion: {
      id: 3,
      estante: 'A1',
      posicion: '02'
    },
    libro: {
      id: 10,
      titulo: 'La danza de los signos',
      autor: 'Autor Ejemplo',
      isbn,
      editorial: 'Editorial',
      genero: 'Ensayo',
      fechaPublicacion: '2020-01-01',
      descripcion: 'Descripción',
      imagenUrl: null,
      slug: 'la-danza-de-los-signos'
    }
  });

  it('mapea título, ubicación, código e ISBN válido sin alterarlos', () => {
    const etiqueta = mapearEjemplarAEtiqueta(crearEjemplarBase('978-84-376-0494-7'));

    expect(etiqueta).toEqual({
      codigoEjemplar: 'LDLS-60113-001',
      titulo: 'La danza de los signos',
      isbn: '978-84-376-0494-7',
      estante: 'A1',
      posicion: '02'
    });
  });

  it('produce "No registrado" cuando el ISBN es nulo', () => {
    const etiqueta = mapearEjemplarAEtiqueta(crearEjemplarBase(null));
    expect(etiqueta.isbn).toBe(ISBN_NO_REGISTRADO);
  });

  it('produce "No registrado" cuando el ISBN está vacío', () => {
    const etiqueta = mapearEjemplarAEtiqueta(crearEjemplarBase(''));
    expect(etiqueta.isbn).toBe(ISBN_NO_REGISTRADO);
  });

  it('produce "No registrado" cuando el ISBN tiene solo espacios', () => {
    const etiqueta = mapearEjemplarAEtiqueta(crearEjemplarBase('    '));
    expect(etiqueta.isbn).toBe(ISBN_NO_REGISTRADO);
  });

  it('lanza error si falta libro o ubicación', () => {
    const sinLibro: Ejemplar = {
      id: 1,
      codigoEjemplar: 'EPA-DBS-001',
      estado: EstadoEjemplar.DISPONIBLE,
      ubicacion: { id: 1, estante: 'B1', posicion: '01' }
    };
    const sinUbicacion: Ejemplar = {
      ...crearEjemplarBase('1234567890'),
      ubicacion: null
    };

    expect(() => mapearEjemplarAEtiqueta(sinLibro)).toThrow(/faltan datos/i);
    expect(() => mapearEjemplarAEtiqueta(sinUbicacion)).toThrow(/faltan datos/i);
  });
});
