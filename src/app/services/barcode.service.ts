import { Injectable } from '@angular/core';
import JsBarcode from 'jsbarcode';

export interface BarcodeImagen {
  dataUrl: string;
  anchoMm: number;
  altoMm: number;
  moduloPx: number;
}

const DPI = 600;
const MM_POR_PULGADA = 25.4;
const ALTO_BARRAS_PX = 472; // 20.0 mm a 600 dpi
const MODULO_BASE_PX = 8;
const MODULO_MINIMO_PX = 6;
const QUIET_ZONE_MODULOS = 10;
const ANCHO_UTIL_MM = 128;

interface JsBarcodeEncoding {
  data?: string;
}

interface JsBarcodeOutput {
  encodings?: JsBarcodeEncoding[];
}

const CRC32_TABLE = crearTablaCrc32();

@Injectable({
  providedIn: 'root'
})
export class BarcodeService {
  generarCodigoBarras(codigo: string): BarcodeImagen {
    const codigoLimpio = this.validarCodigo(codigo);
    const bits = this.codificarCode128(codigoLimpio);
    const totalModulos = bits.length + QUIET_ZONE_MODULOS * 2;

    const moduloPx = this.calcularModuloOptimo(totalModulos);
    const anchoPx = totalModulos * moduloPx;
    const anchoMm = (anchoPx * MM_POR_PULGADA) / DPI;
    const altoMm = (ALTO_BARRAS_PX * MM_POR_PULGADA) / DPI;

    const dataUrl = this.generarPngSinSuavizado(bits, moduloPx, anchoPx, ALTO_BARRAS_PX);

    return {
      dataUrl,
      anchoMm,
      altoMm,
      moduloPx
    };
  }

  private validarCodigo(codigo: string): string {
    if (typeof codigo !== 'string' || codigo.trim().length === 0) {
      throw new Error('El ejemplar no tiene código para generar la etiqueta.');
    }

    const limpio = codigo.trim();
    for (let i = 0; i < limpio.length; i++) {
      const charCode = limpio.charCodeAt(i);
      if (charCode < 32 || charCode > 126) {
        throw new Error('El código del ejemplar contiene caracteres no permitidos.');
      }
    }

    return limpio;
  }

  private codificarCode128(codigo: string): string {
    const salida: JsBarcodeOutput = {};
    JsBarcode(salida as unknown as HTMLElement, codigo, {
      format: 'CODE128',
      displayValue: false,
      margin: 0
    });

    const bits = salida.encodings?.[0]?.data;
    if (!bits || bits.length === 0) {
      throw new Error('No se pudo codificar el código de barras del ejemplar.');
    }
    return bits;
  }

  private calcularModuloOptimo(totalModulos: number): number {
    for (let moduloPx = MODULO_BASE_PX; moduloPx >= MODULO_MINIMO_PX; moduloPx--) {
      const anchoMm = (totalModulos * moduloPx * MM_POR_PULGADA) / DPI;
      if (anchoMm <= ANCHO_UTIL_MM) {
        return moduloPx;
      }
    }

    throw new Error('El código del ejemplar es demasiado largo para la etiqueta.');
  }

  /**
   * Genera un PNG escala de grises de 8 bits sin compresión con pérdida ni suavizado:
   * cada módulo ocupa exactamente `moduloPx` píxeles enteros (#000000 o #FFFFFF).
   */
  private generarPngSinSuavizado(
    bits: string,
    moduloPx: number,
    anchoPx: number,
    altoPx: number
  ): string {
    const anchoFila = 1 + anchoPx; // 1 byte de filtro (0 = None) + píxeles de la fila
    const filaBase = new Uint8Array(anchoFila);
    filaBase[0] = 0; // Filter type: None
    filaBase.fill(255, 1); // Fondo blanco (#FFFFFF)

    const inicioBarrasPx = QUIET_ZONE_MODULOS * moduloPx;
    for (let i = 0; i < bits.length; i++) {
      if (bits[i] === '1') {
        const xInicio = 1 + inicioBarrasPx + i * moduloPx;
        filaBase.fill(0, xInicio, xInicio + moduloPx); // Barra negra (#000000)
      }
    }

    const rawData = new Uint8Array(anchoFila * altoPx);
    for (let y = 0; y < altoPx; y++) {
      rawData.set(filaBase, y * anchoFila);
    }

    const zlibData = envolverZlibSinCompresion(rawData);
    const pngBytes = construirPngGrayscale8(anchoPx, altoPx, zlibData);
    return `data:image/png;base64,${bytesABase64(pngBytes)}`;
  }
}

function construirPngGrayscale8(width: number, height: number, idatData: Uint8Array): Uint8Array {
  const signature = new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10]);

  const ihdrData = new Uint8Array(13);
  const ihdrView = new DataView(ihdrData.buffer);
  ihdrView.setUint32(0, width, false);
  ihdrView.setUint32(4, height, false);
  ihdrData[8] = 8; // Bit depth: 8
  ihdrData[9] = 0; // Color type: Grayscale
  ihdrData[10] = 0; // Compression: deflate
  ihdrData[11] = 0; // Filter: adaptive
  ihdrData[12] = 0; // Interlace: none

  const ihdrChunk = crearChunkPng('IHDR', ihdrData);
  const idatChunk = crearChunkPng('IDAT', idatData);
  const iendChunk = crearChunkPng('IEND', new Uint8Array(0));

  const totalLength = signature.length + ihdrChunk.length + idatChunk.length + iendChunk.length;
  const png = new Uint8Array(totalLength);
  let offset = 0;
  png.set(signature, offset);
  offset += signature.length;
  png.set(ihdrChunk, offset);
  offset += ihdrChunk.length;
  png.set(idatChunk, offset);
  offset += idatChunk.length;
  png.set(iendChunk, offset);

  return png;
}

function crearChunkPng(tipo: string, data: Uint8Array): Uint8Array {
  const chunk = new Uint8Array(4 + 4 + data.length + 4);
  const view = new DataView(chunk.buffer);
  view.setUint32(0, data.length, false);

  for (let i = 0; i < 4; i++) {
    chunk[4 + i] = tipo.charCodeAt(i);
  }
  chunk.set(data, 8);

  const crc = calcularCrc32(chunk.subarray(4, 8 + data.length));
  view.setUint32(8 + data.length, crc, false);

  return chunk;
}

function envolverZlibSinCompresion(data: Uint8Array): Uint8Array {
  const maxBloque = 65535;
  const cantidadBloques = Math.max(1, Math.ceil(data.length / maxBloque));
  const salida = new Uint8Array(2 + data.length + cantidadBloques * 5 + 4);

  // Cabecera zlib: CMF=0x78 (deflate, 32K window), FLG=0x01 (check bits)
  salida[0] = 0x78;
  salida[1] = 0x01;

  let posSalida = 2;
  let posEntrada = 0;

  for (let b = 0; b < cantidadBloques; b++) {
    const restante = data.length - posEntrada;
    const len = Math.min(maxBloque, restante);
    const esUltimo = b === cantidadBloques - 1;
    const nlen = (~len) & 0xffff;

    salida[posSalida++] = esUltimo ? 0x01 : 0x00; // BFINAL + BTYPE=00 (stored)
    salida[posSalida++] = len & 0xff;
    salida[posSalida++] = (len >> 8) & 0xff;
    salida[posSalida++] = nlen & 0xff;
    salida[posSalida++] = (nlen >> 8) & 0xff;

    salida.set(data.subarray(posEntrada, posEntrada + len), posSalida);
    posSalida += len;
    posEntrada += len;
  }

  const adler = calcularAdler32(data);
  const view = new DataView(salida.buffer);
  view.setUint32(posSalida, adler, false);

  return salida;
}

function calcularAdler32(data: Uint8Array): number {
  const MOD_ADLER = 65521;
  let a = 1;
  let b = 0;
  for (let i = 0; i < data.length; i++) {
    a = (a + data[i]) % MOD_ADLER;
    b = (b + a) % MOD_ADLER;
  }
  return ((b << 16) | a) >>> 0;
}

function crearTablaCrc32(): Uint32Array {
  const tabla = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) {
      c = (c & 1) !== 0 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    tabla[n] = c >>> 0;
  }
  return tabla;
}

function calcularCrc32(bytes: Uint8Array): number {
  let crc = 0xffffffff;
  for (let i = 0; i < bytes.length; i++) {
    crc = CRC32_TABLE[(crc ^ bytes[i]) & 0xff] ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function bytesABase64(bytes: Uint8Array): string {
  if (typeof Buffer !== 'undefined') {
    return Buffer.from(bytes).toString('base64');
  }

  const chunkSize = 0x8000;
  let binary = '';
  for (let i = 0; i < bytes.length; i += chunkSize) {
    const slice = bytes.subarray(i, i + chunkSize);
    binary += String.fromCharCode(...slice);
  }
  return btoa(binary);
}
