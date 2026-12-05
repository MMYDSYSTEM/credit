import { Routes } from '@angular/router';

export const DASHBOARD_ROUTES: Routes = [
  { path: '', loadComponent: () => import('./ui/pages/dashboard/dashboard').then((m) => m.Dashboard) },
  { path: 'componentes', loadComponent: () => import('./ui/pages/componentes/componentes').then((m) => m.Componentes) },
];
