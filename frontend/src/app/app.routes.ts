import { Routes } from '@angular/router';
import { conSesion, sinSesion } from './core/auth/auth.guards';
import { Shell } from './core/layout/shell/shell';

export const routes: Routes = [
  {
    path: 'login',
    canActivate: [sinSesion],
    loadComponent: () => import('./features/auth/ui/pages/login/login').then((m) => m.Login),
  },
  {
    path: '',
    component: Shell,
    canActivate: [conSesion],
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
      { path: 'clientes', loadChildren: () => import('./features/clientes/clientes.routes').then(m => m.CLIENTES_ROUTES) },
      { path: 'prestamos', loadChildren: () => import('./features/prestamos/prestamos.routes').then(m => m.PRESTAMOS_ROUTES) },
      { path: 'reportes', loadChildren: () => import('./features/reportes/reportes.routes').then(m => m.REPORTES_ROUTES) },
      { path: 'catalogos', loadChildren: () => import('./features/catalogos/catalogos.routes').then(m => m.CATALOGOS_ROUTES) },
      { path: 'dashboard', loadChildren: () => import('./features/dashboard/dashboard.routes').then(m => m.DASHBOARD_ROUTES) },
    ],
  },
  { path: '**', redirectTo: '' },
];
