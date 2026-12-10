import { Usuario } from './usuario.model';

export interface LoginRequest {
  username: string;
  password: string;
}

export interface RegisterRequest {
  dni: string;
  nombres: string;
  apellidos: string;
  fechaNacimiento: string;
  genero: string;
  username: string;
  telefono: string;
  direccion: string;
  password: string;
}

export interface AuthResponse {
  token: string;
  user: Usuario;
}
