import { Component, computed, inject, signal } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { apply, form } from '@angular/forms/signals';
import { Router, RouterLink } from '@angular/router';
import { Eye, Pencil, Wallet } from '@primeicons/angular';
import { ButtonDirective, ButtonIcon } from 'primeng/button';
import { TableModule } from 'primeng/table';
import { validarPersona } from '../../../../../shared/data/persona.validadores';
import { AlertasService } from '../../../../../shared/ui/alertas/alertas.service';
import { Mensaje } from '../../../../../shared/ui/mensaje/mensaje';
import { Cliente, ClienteGuardar } from '../../../data/cliente.model';
import { ClientesService } from '../../../data/clientes.service';
import { DetalleCliente } from '../../components/detalle-cliente/detalle-cliente';
import { EditarCliente } from '../../components/editar-cliente/editar-cliente';

@Component({
  selector: 'app-clientes-prestamos',
  imports: [TableModule, ButtonDirective, ButtonIcon, Eye, Pencil, Wallet, Mensaje, DetalleCliente, EditarCliente, RouterLink],
  templateUrl: './clientes-prestamos.html',
})
export class ClientesPrestamos {
  private readonly clientesService = inject(ClientesService);
  private readonly alertas = inject(AlertasService);

  protected readonly clientes = rxResource({ stream: () => this.clientesService.consultar() });

  /** Cliente del préstamo recién creado, si se llegó aquí después de guardar uno. */
  protected readonly clienteIdCreado = inject(Router).currentNavigation()?.extras.state?.['prestamoCreado']
    ?.clienteId as number | undefined;

  /** Cliente del préstamo recién creado, buscado en la lista. */
  private readonly clienteCreado = computed(() =>
    this.clientes.value()?.find((cliente) => cliente.id === this.clienteIdCreado),
  );

  /** Aviso con el nombre del cliente; sin nombre mientras la lista no ha cargado. */
  protected readonly textoPrestamoCreado = computed(() => {
    const cliente = this.clienteCreado();
    return cliente
      ? `Préstamo creado para ${cliente.nombre} ${cliente.apellidoPaterno} ${cliente.apellidoMaterno}.`
      : 'Préstamo creado.';
  });

  protected readonly clienteSeleccionado = signal<Cliente | undefined>(undefined);
  protected readonly detalleVisible = signal(false);

  /** Abre el modal con los datos del cliente de la fila. */
  protected verDetalle(cliente: Cliente): void {
    this.clienteSeleccionado.set(cliente);
    this.detalleVisible.set(true);
  }

  /** Modelo del formulario de edición; se llena con el cliente al abrir el modal. */
  protected readonly clienteEditado = signal<ClienteGuardar>({
    nombre: '', apellidoPaterno: '', apellidoMaterno: '', curp: '', rfc: '', email: '',
  });
  protected readonly formularioEditar = form(this.clienteEditado, (f) => apply(f, validarPersona));
  protected readonly editarVisible = signal(false);
  protected readonly guardandoEdicion = signal(false);
  private idEditado = 0;

  /** Carga los datos del cliente en el formulario, sin errores marcados de una edición anterior, y abre el modal. */
  protected editar({ id, ...datos }: Cliente): void {
    this.idEditado = id;
    this.formularioEditar().reset(datos);
    this.editarVisible.set(true);
  }

  protected guardarEdicion(): void {
    this.formularioEditar().markAsTouched();
    if (this.formularioEditar().invalid()) return;

    this.guardandoEdicion.set(true);
    this.clientesService.actualizar(this.idEditado, this.clienteEditado()).subscribe({
      next: () => this.alGuardarEdicion(),
      error: () => this.alFallarEdicion(),
    });
  }

  /** Cierra, vuelve a pedir la lista y avisa. */
  private alGuardarEdicion(): void {
    this.guardandoEdicion.set(false);
    this.editarVisible.set(false);
    this.clientes.reload();
    this.alertas.exito('Cliente actualizado correctamente.');
  }

  private alFallarEdicion(): void {
    this.guardandoEdicion.set(false);
    this.alertas.error('No se pudo actualizar el cliente.');
  }
}
