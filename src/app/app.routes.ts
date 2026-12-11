import { Routes } from '@angular/router';
import { AuthGuard } from './guards/auth-guard';
import { StaffGuard } from './guards/staff-guard';
import { AdminGuard } from './guards/admin-guard';
import { BibliotecarioGuard } from './guards/bibliotecario-guard';

export const routes: Routes = [
  {
    path: 'dashboard',
    canActivate: [StaffGuard],
    canActivateChild: [StaffGuard],
    loadComponent: () => import('./dashboard/dashboard-navbar/dashboard-navbar.component').then(m => m.DashboardNavbarComponent),
    children: [
      { path: '', pathMatch: 'full', loadComponent: () => import('./dashboard/dashboard/dashboard.component').then(m => m.DashboardComponent) },
      { path: 'libros', loadComponent: () => import('./dashboard/libros/libros.component').then(m => m.LibrosComponent) },
      { path: 'ejemplares', loadComponent: () => import('./dashboard/ejemplares/ejemplares.component').then(m => m.EjemplaresComponent) },
      { path: 'usuarios', loadComponent: () => import('./dashboard/usuarios/usuarios.component').then(m => m.UsuariosComponent) },
      { path: 'reservas', canActivate: [BibliotecarioGuard], loadComponent: () => import('./dashboard/reservas/reservas.component').then(m => m.ReservasComponent) },
      { path: 'devoluciones', canActivate: [BibliotecarioGuard], loadComponent: () => import('./dashboard/devoluciones/devoluciones.component').then(m => m.DevolucionesComponent) },
      { path: 'prestamos', canActivate: [AdminGuard], loadComponent: () => import('./dashboard/prestamos/prestamos.component').then(m => m.PrestamosComponent) },
      { path: 'atrasadas', loadComponent: () => import('./dashboard/atrasadas/atrasadas.component').then(m => m.AtrasadasComponent) },
      { path: 'reporte', canActivate: [AdminGuard], loadComponent: () => import('./dashboard/reporte/reporte.component').then(m => m.ReporteComponent) },
    ],
  },
  {
    path: '',
    loadComponent: () => import('./paginas/principal-navbar/principal-navbar.component').then(m => m.PrincipalNavbarComponent),
    children: [
      { path: '', pathMatch: 'full', loadComponent: () => import('./paginas/principal/principal.component').then(m => m.PrincipalComponent) },
      { path: 'catalogo', loadComponent: () => import('./paginas/catalogo/catalogo.component').then(m => m.CatalogoComponent) },
      { path: 'faq', loadComponent: () => import('./paginas/faq/faq.component').then(m => m.FaqComponent) },
      { path: 'registrar', loadComponent: () => import('./paginas/registrar/registrar.component').then(m => m.RegistrarComponent) },
      { path: 'detalle/:slug', loadComponent: () => import('./paginas/detalle/detalle.component').then(m => m.DetalleComponent) },
      { path: 'prestamo/:slug', canActivate: [AuthGuard], loadComponent: () => import('./paginas/prestamo/prestamo.component').then(m => m.PrestamoComponent) },
      { path: 'cuenta', canActivate: [AuthGuard], loadComponent: () => import('./paginas/cuenta/cuenta.component').then(m => m.CuentaComponent) },
      { path: 'mis-reservas', canActivate: [AuthGuard], loadComponent: () => import('./paginas/mis-reservas/mis-reservas.component').then(m => m.MisReservasComponent) },
    ],
  },
  { path: '**', redirectTo: '' },
];
