import { Routes } from '@angular/router';

export const CLIENTES_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./ui/pages/clientes-prestamos/clientes-prestamos').then(m => m.ClientesPrestamos),
  },
  {
    path: ':clienteId/prestamos',
    loadComponent: () =>
      import('./ui/pages/prestamos-cliente/prestamos-cliente').then(m => m.PrestamosCliente),
  },
];
