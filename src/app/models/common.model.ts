export interface ReferenciaId {
  id: number;
}

export interface ApiError {
  mensaje: string;
}

export interface ApiValidacionError {
  mensaje: string;
  errores: Record<string, string>;
}
