export interface FiltroFechasReporte {
  /** Fecha inicial en formato ISO YYYY-MM-DD */
  desde?: string;
  /** Fecha final en formato ISO YYYY-MM-DD */
  hasta?: string;
}

export interface ArchivoReporte {
  blob: Blob;
  nombreArchivo: string;
}
