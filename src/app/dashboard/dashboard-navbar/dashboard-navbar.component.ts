import { Component, HostListener } from '@angular/core';
import { RouterOutlet, RouterLink, RouterLinkActive, IsActiveMatchOptions } from '@angular/router';
import { AuthService } from '@app/services/auth.service';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-dashboard-navbar',
  imports: [RouterOutlet, RouterLink, RouterLinkActive, CommonModule],
  templateUrl: './dashboard-navbar.component.html',
  styleUrl: './dashboard-navbar.component.scss'
})
export class DashboardNavbarComponent {

  constructor(
    public authService: AuthService
  ) { }

  logout() {
    this.authService.logout();
  }

  abierto = false;
  abiertoAdmin = false;

  /** Marca activo el ítem solo si coinciden ruta y query params (?vista=...). */
  readonly opcionesActivoExacto: IsActiveMatchOptions = {
    paths: 'exact',
    queryParams: 'exact',
    matrixParams: 'ignored',
    fragment: 'ignored'
  };

  // Opcional: cerrar al hacer clic fuera
  @HostListener('document:click', ['$event'])
  cerrarAlClickFuera(event: Event) {
    if (!(event.target as HTMLElement).closest('.dropdown')) {
      this.abierto = false;
      this.abiertoAdmin = false;
    }
  }
}
