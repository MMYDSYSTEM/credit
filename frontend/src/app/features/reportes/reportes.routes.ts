import { Routes } from '@angular/router';

export const REPORTES_ROUTES: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'cobranza' },
  {
    path: 'cobranza',
    loadComponent: () => import('./ui/pages/lista-cobranza/lista-cobranza').then(m => m.ListaCobranza),
  },
  {
    path: 'anticipados',
    loadComponent: () => import('./ui/pages/pagos-anticipados/pagos-anticipados').then(m => m.PagosAnticipados),
  },
  {
    path: 'recorridos',
    loadComponent: () => import('./ui/pages/pagos-recorridos/pagos-recorridos').then(m => m.PagosRecorridos),
  },
];
