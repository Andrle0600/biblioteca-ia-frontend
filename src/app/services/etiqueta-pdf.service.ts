import { Injectable } from '@angular/core';
import { jsPDF } from 'jspdf';
import { EtiquetaEjemplar, ISBN_NO_REGISTRADO } from '@app/models/etiqueta-ejemplar.model';
import { BarcodeService } from './barcode.service';

const ANCHO_PAGINA_MM = 148;
const ALTO_PAGINA_MM = 210;
const MARGEN_MM = 10;
const ANCHO_UTIL_MM = ANCHO_PAGINA_MM - MARGEN_MM * 2; // 128 mm
const LIMITE_INFERIOR_MM = ALTO_PAGINA_MM - MARGEN_MM; // 200 mm
const SEPARACION_BLOQUES_MM = 8;

@Injectable({
  providedIn: 'root'
})
export class EtiquetaPdfService {
  constructor(private barcodeService: BarcodeService) {}

  generarPdf(etiqueta: EtiquetaEjemplar): Blob {
    const doc = this.crearDocumento(etiqueta);
    return doc.output('blob');
  }

  /**
   * Construye el documento jsPDF en A5 vertical (148 × 210 mm).
   * Expuesto para facilitar la inspección estructural en pruebas unitarias.
   */
  crearDocumento(etiqueta: EtiquetaEjemplar): jsPDF {
    const barcode = this.barcodeService.generarCodigoBarras(etiqueta.codigoEjemplar);
    const codigoLimpio = etiqueta.codigoEjemplar.trim();

    const doc = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: [ANCHO_PAGINA_MM, ALTO_PAGINA_MM]
    });

    // 1. Copia 1 del código de barras + código legible
    const yBarras1 = MARGEN_MM;
    doc.addImage(
      barcode.dataUrl,
      'PNG',
      MARGEN_MM,
      yBarras1,
      barcode.anchoMm,
      barcode.altoMm,
      'codigo-barras-ejemplar'
    );

    const yCodigo1 = yBarras1 + barcode.altoMm + 3.5;
    this.dibujarCodigoLegible(doc, codigoLimpio, MARGEN_MM + barcode.anchoMm / 2, yCodigo1);

    // 2. Línea punteada de separación a todo el ancho útil
    const yLinea = yCodigo1 + 5;
    doc.setDrawColor(0, 0, 0);
    doc.setLineWidth(0.3);
    doc.setLineDashPattern([2, 2], 0);
    doc.line(MARGEN_MM, yLinea, MARGEN_MM + ANCHO_UTIL_MM, yLinea);
    doc.setLineDashPattern([], 0);

    // 3. Copia 2 del código de barras (idéntica a la copia 1) + código legible
    const yBarras2 = yLinea + 4;
    doc.addImage(
      barcode.dataUrl,
      'PNG',
      MARGEN_MM,
      yBarras2,
      barcode.anchoMm,
      barcode.altoMm,
      'codigo-barras-ejemplar'
    );

    const yCodigo2 = yBarras2 + barcode.altoMm + 3.5;
    this.dibujarCodigoLegible(doc, codigoLimpio, MARGEN_MM + barcode.anchoMm / 2, yCodigo2);

    // 4. Bloque de etiqueta en Helvetica 12
    const yInicioEtiqueta = yCodigo2 + SEPARACION_BLOQUES_MM + 3;
    this.dibujarBloqueEtiqueta(doc, etiqueta, yInicioEtiqueta);

    return doc;
  }

  private dibujarCodigoLegible(doc: jsPDF, codigo: string, centroX: number, y: number): void {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.text(codigo, centroX, y, { align: 'center' });
  }

  private dibujarBloqueEtiqueta(doc: jsPDF, etiqueta: EtiquetaEjemplar, yInicio: number): void {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(12);

    const isbnTexto =
      typeof etiqueta.isbn === 'string' && etiqueta.isbn.trim().length > 0
        ? etiqueta.isbn
        : ISBN_NO_REGISTRADO;

    const lineasTitulo = doc.splitTextToSize(`Título: ${etiqueta.titulo}`, ANCHO_UTIL_MM) as string[];
    const lineasIsbn = doc.splitTextToSize(`ISBN: ${isbnTexto}`, ANCHO_UTIL_MM) as string[];
    const lineasUbicacion = doc.splitTextToSize(
      `Ubicación: Estante ${etiqueta.estante} - ${etiqueta.posicion}`,
      ANCHO_UTIL_MM
    ) as string[];

    const todasLasLineas = [...lineasTitulo, ...lineasIsbn, ...lineasUbicacion];
    const alturaLineaMm = doc.getLineHeight() / doc.internal.scaleFactor;
    const descendenteMm = 1.5;
    const yFinal = yInicio + (todasLasLineas.length - 1) * alturaLineaMm + descendenteMm;

    if (yFinal > LIMITE_INFERIOR_MM) {
      throw new Error('El contenido no cabe en la etiqueta.');
    }

    let yActual = yInicio;
    for (const linea of todasLasLineas) {
      doc.text(linea, MARGEN_MM, yActual);
      yActual += alturaLineaMm;
    }
  }
}
