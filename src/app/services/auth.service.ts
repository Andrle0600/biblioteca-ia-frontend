// auth.service.ts (reemplazar/añadir)
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { BehaviorSubject, catchError, map, Observable, tap, throwError } from 'rxjs';
import { UsuariosService } from './usuarios.service';
import { API_BASE_URL } from './api-config';
import { AuthResponse, LoginRequest, RegisterRequest } from '@app/models/auth.model';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private authUrl = `${API_BASE_URL}/auth`;
  private apiUrl = `${this.authUrl}/login`;
  public userSubject = new BehaviorSubject<any>(this.getUsuario());
  public user$ = this.userSubject.asObservable();

  constructor(
    private http: HttpClient,
    private router: Router,
    private usuarioService: UsuariosService
  ) {
    const token = this.getToken();
    if (token && token.split('.').length !== 3) {
      this.storage?.removeItem('token');
      this.storage?.removeItem('usuario');
      this.userSubject.next(null);
    }
  }

  autenticar(credenciales: LoginRequest): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(this.apiUrl, credenciales);
  }

  registrar(datos: RegisterRequest): Observable<string> {
    return this.http.post(`${this.authUrl}/registrar`, datos, { responseType: 'text' });
  }

  login(username: string, password: string): Observable<void> {
    return this.autenticar({ username, password }).pipe(
      tap(response => {
        const token = response.token;
        const user = response.user ?? response;

        if (token) {
          this.storage?.setItem('token', token);
        }

        this.storage?.setItem('usuario', JSON.stringify(user));
        this.userSubject.next(user);

        // 🔥 Redirección según rol
        if (this.canAccessDashboard()) {
          this.router.navigate(['/dashboard']);
        } else {
          this.router.navigate(['/cuenta']);
        }
      }),
      map(() => { }),
      catchError(error => {
        console.error('Login error:', error);
        return throwError(() => error);
      })
    );
  }


  getToken(): string | null {
    return this.storage?.getItem('token') ?? null;
  }

  getUsuario(): any {
    const usuario = this.storage?.getItem('usuario');
    try {
      return usuario ? JSON.parse(usuario) : null;
    } catch {
      this.storage?.removeItem('usuario');
      this.storage?.removeItem('token');
      return null;
    }
  }

  private get storage(): Storage | null {
    try {
      const storage = typeof window === 'undefined' ? null : window.localStorage;
      return storage && typeof storage.getItem === 'function' ? storage : null;
    } catch {
      return null;
    }
  }

  logout(): void {
    this.storage?.removeItem('usuario');
    this.storage?.removeItem('token');
    this.userSubject.next(null);
    this.router.navigate(['/']);
  }

  isAuthenticated(): boolean {
    return !!this.getToken() && !!this.getUsuario();
  }

  isAdmin(): boolean {
    // roles podría venir como [{id:..., name:"ROLE_ADMIN"}, ...]
    return this.hasRole('ADMIN');
  }

  isBibliotecario(): boolean {
    return this.hasRole('BIBLIOTECARIO');
  }

  /** Administrador y Bibliotecario pueden entrar al panel /dashboard */
  canAccessDashboard(): boolean {
    return this.isAdmin() || this.isBibliotecario();
  }

  private hasRole(role: string): boolean {
    const usuario = this.getUsuario();
    if (!usuario || !usuario.roles) return false;
    return usuario.roles.some((r: any) => r.name === `ROLE_${role}` || r.name === role);
  }

  actualizarUsuarioConReserva(nuevaReserva: any): void {
    const usuarioActual = this.getUsuario();
    if (usuarioActual) {
      const usuarioActualizado = {
        ...usuarioActual,
        reservas: [...(usuarioActual.reservas || []), nuevaReserva]
      };
      this.storage?.setItem('usuario', JSON.stringify(usuarioActualizado));
      this.userSubject.next(usuarioActualizado);
    }
  }

  actualizarUsuarioDesdeBackend(): void {
    const usuario = this.getUsuario();
    if (!usuario?.id) return;

    this.usuarioService.getUsuario(usuario.id).subscribe({
      next: (usuarioActualizado) => {
        this.storage?.setItem('usuario', JSON.stringify(usuarioActualizado));
        this.userSubject.next(usuarioActualizado);
      },
      error: (err) => {
        console.error('Error actualizando usuario desde backend:', err);
      }
    });
  }
}
