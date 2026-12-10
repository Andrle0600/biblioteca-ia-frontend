import { TestBed } from '@angular/core/testing';
import { BarcodeService } from './barcode.service';

function leerDimensionesPng(dataUrl: string): { width: number; height: number } {
  const base64 = dataUrl.replace(/^data:image\/png;base64,/, '');
  const bytes = Buffer.from(base64, 'base64');
  // Firma PNG (8 bytes) + longitud IHDR (4) + tipo "IHDR" (4) = offset 16
  const width = bytes.readUInt32BE(16);
  const height = bytes.readUInt32BE(20);
  return { width, height };
}

describe('BarcodeService', () => {
  let service: BarcodeService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(BarcodeService);
  });

  it('genera imágenes válidas para los códigos reales y anchos distintos cuando difieren en longitud', () => {
    const b1 = service.generarCodigoBarras('LDLS-60113-001');
    const b2 = service.generarCodigoBarras('EPA-DBS-002');
    const b3 = service.generarCodigoBarras('12RPV-93302-001');

    for (const img of [b1, b2, b3]) {
      expect(img.dataUrl.startsWith('data:image/png;base64,')).toBe(true);
      expect(img.anchoMm).toBeGreaterThan(0);
      expect(img.anchoMm).toBeLessThanOrEqual(128);
    }

    // EPA-DBS-002 es más corto que 12RPV-93302-001, por lo que su ancho debe ser menor
    expect(b2.anchoMm).toBeLessThan(b3.anchoMm);
  });

  it('genera un alto correspondiente a 20 mm (472 px a 600 dpi)', () => {
    const resultado = service.generarCodigoBarras('LDLS-60113-001');
    const { height } = leerDimensionesPng(resultado.dataUrl);

    expect(height).toBe(472);
    expect(Math.abs(resultado.altoMm - 20)).toBeLessThanOrEqual(0.2);
  });

  it('lanza error si el código está vacío o solo tiene espacios', () => {
    expect(() => service.generarCodigoBarras('')).toThrow(/no tiene código/i);
    expect(() => service.generarCodigoBarras('   ')).toThrow(/no tiene código/i);
  });

  it('lanza error si el código contiene tilde o ñ', () => {
    expect(() => service.generarCodigoBarras('CÓDIGO-001')).toThrow(/no permitidos/i);
    expect(() => service.generarCodigoBarras('ESPAÑA-001')).toThrow(/no permitidos/i);
  });

  it('lanza error si el código tiene 60 caracteres (no cabe ni con 6 px)', () => {
    const codigoLargo = 'A'.repeat(60);
    expect(() => service.generarCodigoBarras(codigoLargo)).toThrow(/demasiado largo/i);
  });

  it('reduce el módulo entre 6 y 8 px para un código de longitud intermedia que no cabe con 8 px', () => {
    // 32 letras en Code 128B: (32 + 3) * 11 + 2 + 20 quiet zone = 407 módulos
    // Con 8 px: 407 * 8 * 25.4 / 600 = 137.84 mm (> 128 mm)
    // Con 7 px: 407 * 7 * 25.4 / 600 = 120.61 mm (<= 128 mm)
    const codigoIntermedio = 'A'.repeat(32);
    const resultado = service.generarCodigoBarras(codigoIntermedio);

    expect(resultado.moduloPx).toBeGreaterThanOrEqual(6);
    expect(resultado.moduloPx).toBeLessThan(8);
    expect(resultado.anchoMm).toBeLessThanOrEqual(128);
  });
});
