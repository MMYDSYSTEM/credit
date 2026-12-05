import { Component, input, model, output } from '@angular/core';
import { ButtonDirective } from 'primeng/button';
import { Dialog } from 'primeng/dialog';

/** Modal que pide confirmar antes de eliminar un registro. */
@Component({
  selector: 'app-confirmar-eliminacion',
  imports: [ButtonDirective, Dialog],
  templateUrl: './confirmar-eliminacion.html',
})
export class ConfirmarEliminacion {
  readonly texto = input.required<string>();
  readonly eliminando = input(false);
  /** Abierto o cerrado; la página lo controla y el modal lo cambia al cerrarse. */
  readonly visible = model(false);

  readonly confirmar = output<void>();
}
