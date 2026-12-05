import { Component, computed, inject, input, numberAttribute } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { Eye } from '@primeicons/angular';
import { ButtonDirective, ButtonIcon } from 'primeng/button';
import { TableModule } from 'primeng/table';
import { formatoFecha, formatoMoneda } from '../../../../../shared/data/formatos';
import { ClientesService } from '../../../data/clientes.service';

/** Préstamos de un cliente: /clientes/:clienteId/prestamos */
@Component({
  selector: 'app-prestamos-cliente',
  imports: [RouterLink, ButtonDirective, ButtonIcon, Eye, TableModule],
  templateUrl: './prestamos-cliente.html',
})
export class PrestamosCliente {
  private readonly clientesService = inject(ClientesService);

  /** Parámetro de la ruta; llega como texto y se convierte a número. */
  readonly clienteId = input.required({ transform: numberAttribute });

  protected readonly cliente = rxResource({
    params: () => this.clienteId(),
    stream: ({ params: id }) => this.clientesService.obtener(id),
  });

  protected readonly prestamos = rxResource({
    params: () => this.clienteId(),
    stream: ({ params: id }) => this.clientesService.prestamosDelCliente(id),
  });

  protected readonly nombreCliente = computed(() => {
    const c = this.cliente.value();
    return c ? `${c.nombre} ${c.apellidoPaterno} ${c.apellidoMaterno}` : '';
  });

  /** Solo sin préstamos pendientes; mientras carga también queda deshabilitado. */
  protected readonly puedeAsignar = computed(
    () => !this.prestamos.isLoading() && !(this.prestamos.value() ?? []).some((prestamo) => !prestamo.pagado),
  );

  protected readonly formatoFecha = formatoFecha;
  protected readonly formatoMoneda = formatoMoneda;
}
