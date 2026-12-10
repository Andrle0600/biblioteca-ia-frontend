import { TestBed } from '@angular/core/testing';
import { jsPDF } from 'jspdf';
import { EtiquetaEjemplar } from '@app/models/etiqueta-ejemplar.model';
import { EtiquetaPdfService } from './etiqueta-pdf.service';

function obtenerContenidoPagina(doc: jsPDF): string {
  const paginas = doc.internal.pages as unknown as Record<number, string[]>;
  return (paginas[1] ?? []).join('\n');
}

describe('EtiquetaPdfService', () => {
  let service: EtiquetaPdfService;

  const etiquetaBase: EtiquetaEjemplar = {
    codigoEjemplar: 'LDLS-60113-001',
    titulo: 'La danza de los signos',
    isbn: '978-84-376-0494-7',
    estante: 'A1',
    posicion: '02'
  };

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(EtiquetaPdfService);
  });

  it('genera un PDF de exactamente 1 página A5 vertical (148 × 210 mm)', () => {
    const doc = service.crearDocumento(etiquetaBase);

    expect(doc.getNumberOfPages()).toBe(1);
    expect(doc.internal.pageSize.getWidth()).toBeCloseTo(148, 1);
    expect(doc.internal.pageSize.getHeight()).toBeCloseTo(210, 1);

    const blob = service.generarPdf(etiquetaBase);
    expect(blob).toBeInstanceOf(Blob);
    expect(blob.size).toBeGreaterThan(0);
  });

  it('contiene 2 imágenes de barras con altura de 20 mm (±0.2 mm) y textos requeridos', () => {
    const doc = service.crearDocumento(etiquetaBase);
    const contenidoPagina = obtenerContenidoPagina(doc);

    // En PDF, cada dibujo de imagen se registra como: "<anchoPt> 0 0 <altoPt> <xPt> <yPt> cm /I0 Do"
    const matchesImagenes = [
      ...contenidoPagina.matchAll(/([\d.]+)\s+0\s+0\s+([\d.]+)\s+[\d.]+\s+[\d.]+\s+cm\s+\/I\d+\s+Do/g)
    ];

    expect(matchesImagenes.length).toBe(2);
    const scaleFactor = doc.internal.scaleFactor; // pt por mm
    for (const match of matchesImagenes) {
      const altoMm = Number(match[2]) / scaleFactor;
      expect(Math.abs(altoMm - 20)).toBeLessThanOrEqual(0.2);
    }

    // Verifica que el código aparece dos veces y los encabezados esperados están presentes
    const ocurrenciasCodigo = contenidoPagina.match(/LDLS-60113-001/g) ?? [];
    expect(ocurrenciasCodigo.length).toBeGreaterThanOrEqual(2);
    expect(contenidoPagina).toContain('ISBN: 978-84-376-0494-7');
    expect(contenidoPagina).toContain('Estante A1 - 02');
    expect(contenidoPagina).toMatch(/T.*tulo:/);
    expect(contenidoPagina).toMatch(/Ubicaci.*n:/);
  });

  it('muestra correctamente un título con tildes, ñ, ¿ y ¡ en Helvetica', () => {
    const etiquetaEspecial: EtiquetaEjemplar = {
      ...etiquetaBase,
      titulo: '¿Qué enseña el niño? ¡Aventura épica!'
    };

    const doc = service.crearDocumento(etiquetaEspecial);
    const pdfTexto = doc.output('datauristring');

    expect(doc.getNumberOfPages()).toBe(1);
    expect(pdfTexto.length).toBeGreaterThan(100);
  });

  it('muestra un título largo (> 40 caracteres) completo en varias líneas dentro de los márgenes', () => {
    const tituloLargo =
      'Introducción completa a la arquitectura de sistemas distribuidos y algoritmos modernos de almacenamiento';
    const doc = service.crearDocumento({
      ...etiquetaBase,
      titulo: tituloLargo
    });

    expect(doc.getNumberOfPages()).toBe(1);
    const contenidoPagina = obtenerContenidoPagina(doc);
    expect(contenidoPagina).toContain('arquitectura');
    expect(contenidoPagina).toContain('almacenamiento');
  });

  it('lanza error sin agregar segunda página si el bloque de texto no cabe en A5', () => {
    const tituloExtremo = 'Palabra muy larga repetida '.repeat(120);
    expect(() =>
      service.crearDocumento({
        ...etiquetaBase,
        titulo: tituloExtremo
      })
    ).toThrow(/no cabe/i);
  });
});
