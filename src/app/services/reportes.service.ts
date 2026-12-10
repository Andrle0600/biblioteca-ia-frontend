import { Injectable } from '@angular/core';
import { HttpClient, HttpParams, HttpResponse } from '@angular/common/http';
import { map, Observable } from 'rxjs';
import { API_BASE_URL } from './api-config';
import { ArchivoReporte, FiltroFechasReporte } from '@app/models/reporte.model';

@Injectable({
  providedIn: 'root'
})
export class ReportesService {
  private readonly apiUrl = `${API_BASE_URL}/reportes`;

  constructor(private http: HttpClient) {}

  obtenerReporteCatalogoLibros(): Observable<ArchivoReporte> {
    return this.descargarDesdeEndpoint('/catalogo-libros', 'Catálogo de libros.xlsx');
  }

  obtenerReporteEjemplares(): Observable<ArchivoReporte> {
    return this.descargarDesdeEndpoint('/ejemplares', 'Ejemplares.xlsx');
  }

  obtenerReportePrestamos(filtro?: FiltroFechasReporte): Observable<ArchivoReporte> {
    return this.descargarDesdeEndpoint('/prestamos', 'Préstamos.xlsx', filtro);
  }

  obtenerReporteDevoluciones(filtro?: FiltroFechasReporte): Observable<ArchivoReporte> {
    return this.descargarDesdeEndpoint('/devoluciones', 'Devoluciones.xlsx', filtro);
  }

  guardarArchivoEnNavegador(archivo: ArchivoReporte): void {
    if (typeof window === 'undefined' || typeof document === 'undefined') {
      return;
    }
    const url = window.URL.createObjectURL(archivo.blob);
    const enlace = document.createElement('a');
    enlace.href = url;
    enlace.download = archivo.nombreArchivo;
    document.body.appendChild(enlace);
    enlace.click();
    document.body.removeChild(enlace);
    window.URL.revokeObjectURL(url);
  }

  private descargarDesdeEndpoint(
    ruta: string,
    nombrePorDefecto: string,
    filtro?: FiltroFechasReporte
  ): Observable<ArchivoReporte> {
    let params = new HttpParams();
    if (filtro?.desde) {
      params = params.set('desde', filtro.desde);
    }
    if (filtro?.hasta) {
      params = params.set('hasta', filtro.hasta);
    }

    return this.http
      .get(`${this.apiUrl}${ruta}`, {
        params,
        observe: 'response',
        responseType: 'blob'
      })
      .pipe(
        map((response: HttpResponse<Blob>) => ({
          blob: response.body ?? new Blob(),
          nombreArchivo: this.extraerNombreArchivo(
            response.headers.get('Content-Disposition'),
            nombrePorDefecto
          )
        }))
      );
  }

  private extraerNombreArchivo(contentDisposition: string | null, fallback: string): string {
    if (!contentDisposition) {
      return fallback;
    }

    const utf8Match = /filename\*=UTF-8''([^;]+)/i.exec(contentDisposition);
    if (utf8Match?.[1]) {
      try {
        return decodeURIComponent(utf8Match[1].trim());
      } catch {
        return utf8Match[1].trim();
      }
    }

    const simpleMatch = /filename="?([^";]+)"?/i.exec(contentDisposition);
    if (simpleMatch?.[1]) {
      return simpleMatch[1].trim();
    }

    return fallback;
  }
}
