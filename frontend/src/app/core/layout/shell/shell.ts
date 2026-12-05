import { Component, inject, signal } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from '../../auth/auth.service';

/** Opción del menú: lleva a una ruta o, si tiene hijos, abre un submenú. */
interface NavItem {
  label: string;
  route?: string;
  hijos?: NavItem[];
}

@Component({
  selector: 'app-shell',
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: './shell.html',
  host: {
    '(document:click)': 'cerrarSubmenuFuera($event)',
    '(document:keydown.escape)': 'cerrarSubmenu()',
  },
})
export class Shell {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  /** Usuario con sesión, para mostrar su nombre en el encabezado. */
  protected readonly usuario = this.auth.usuario;
  protected readonly menuAbierto = signal(false);
  /** Etiqueta del submenú abierto en escritorio; null si ninguno. */
  protected readonly submenuAbierto = signal<string | null>(null);

  protected readonly navItems: NavItem[] = [
    { label: 'Dashboard', route: '/dashboard' },
    { label: 'Clientes', route: '/clientes' },
    { label: 'Registrar Préstamo', route: '/prestamos/asignar' },
    {
      label: 'Reportes',
      hijos: [
        { label: 'Lista Cobranza', route: '/reportes/cobranza' },
        { label: 'Pagos Anticipados', route: '/reportes/anticipados' },
        { label: 'Pagos Recorridos', route: '/reportes/recorridos' },
      ],
    },
    {
      label: 'Catálogos',
      hijos: [
        { label: 'Tipos De Préstamo', route: '/catalogos/tipos-prestamo' },
        { label: 'Plazos Diarios', route: '/catalogos/plazos-diarios' },
        { label: 'Niveles De Préstamo', route: '/catalogos/niveles-prestamo' },
        { label: 'Días Festivos', route: '/catalogos/dias-festivos' },
        { label: 'Tipos De Día Festivo', route: '/catalogos/tipos-dia-festivo' },
      ],
    },
  ];

  protected salir(): void {
    this.cerrarMenu();
    this.auth.salir();
    this.router.navigateByUrl('/login');
  }

  protected toggleMenu(): void {
    this.menuAbierto.update(abierto => !abierto);
  }

  protected cerrarMenu(): void {
    this.menuAbierto.set(false);
  }

  protected toggleSubmenu(label: string): void {
    this.submenuAbierto.update((abierto) => (abierto === label ? null : label));
  }

  protected cerrarSubmenu(): void {
    this.submenuAbierto.set(null);
  }

  /** Un clic fuera del submenú lo cierra. */
  protected cerrarSubmenuFuera(event: Event): void {
    if (event.target instanceof Element && event.target.closest('[data-submenu]')) return;
    this.cerrarSubmenu();
  }
}
