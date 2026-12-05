import { Component, computed, input, model } from '@angular/core';
import { Dialog } from 'primeng/dialog';
import { Cliente } from '../../../data/cliente.model';

/** Modal de solo lectura con los datos de un cliente. */
@Component({
  selector: 'app-detalle-cliente',
  imports: [Dialog],
  templateUrl: './detalle-cliente.html',
})
export class DetalleCliente {
  readonly cliente = input<Cliente | undefined>();
  /** Abierto o cerrado; la página lo controla y el modal lo cambia al cerrarse. */
  readonly visible = model(false);

  protected readonly nombreCompleto = computed(() => {
    const c = this.cliente();
    return c ? `${c.nombre} ${c.apellidoPaterno} ${c.apellidoMaterno}` : '';
  });
}
