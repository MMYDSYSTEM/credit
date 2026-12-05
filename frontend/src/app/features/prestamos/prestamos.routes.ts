import { Routes } from '@angular/router';

export const PRESTAMOS_ROUTES: Routes = [
  {
    path: 'asignar',
    loadComponent: () => import('./ui/pages/asignar-prestamo/asignar-prestamo').then(m => m.AsignarPrestamo),
  },
  {
    path: ':prestamoId',
    loadComponent: () => import('./ui/pages/detalle-prestamo/detalle-prestamo').then(m => m.DetallePrestamo),
  },
];
