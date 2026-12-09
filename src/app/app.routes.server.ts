import { RenderMode, ServerRoute } from '@angular/ssr';

export const serverRoutes: ServerRoute[] = [
  { path: 'dashboard', renderMode: RenderMode.Client },
  { path: 'dashboard/**', renderMode: RenderMode.Client },
  { path: 'cuenta', renderMode: RenderMode.Client },
  { path: 'mis-reservas', renderMode: RenderMode.Client },
  { path: 'prestamo/:slug', renderMode: RenderMode.Client },
  { path: '**', renderMode: RenderMode.Server },
];
