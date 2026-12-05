import { Routes } from '@angular/router';

export const CATALOGOS_ROUTES: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'tipos-prestamo' },
  {
    path: 'tipos-prestamo',
    loadComponent: () => import('./ui/pages/tipos-prestamo/tipos-prestamo').then((m) => m.TiposPrestamo),
  },
  {
    path: 'plazos-diarios',
    loadComponent: () => import('./ui/pages/plazos-diarios/plazos-diarios').then((m) => m.PlazosDiarios),
  },
  {
    path: 'niveles-prestamo',
    loadComponent: () => import('./ui/pages/niveles-prestamo/niveles-prestamo').then((m) => m.NivelesPrestamo),
  },
  {
    path: 'dias-festivos',
    loadComponent: () => import('./ui/pages/dias-festivos/dias-festivos').then((m) => m.DiasFestivos),
  },
  {
    path: 'tipos-dia-festivo',
    loadComponent: () => import('./ui/pages/tipos-dia-festivo/tipos-dia-festivo').then((m) => m.TiposDiaFestivo),
  },
];
