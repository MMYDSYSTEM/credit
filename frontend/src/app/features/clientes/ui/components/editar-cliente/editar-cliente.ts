import { Component, input, model, output } from '@angular/core';
import { FieldTree, FormField } from '@angular/forms/signals';
import { ButtonDirective } from 'primeng/button';
import { Dialog } from 'primeng/dialog';
import { InputText } from 'primeng/inputtext';
import { ValidateInput } from '../../../../../shared/ui/validate-input/validate-input';
import { ClienteGuardar } from '../../../data/cliente.model';

/** Modal con los campos del cliente; la página arma el formulario y decide qué hacer al guardar o cancelar. */
@Component({
  selector: 'app-editar-cliente',
  imports: [Dialog, ButtonDirective, FormField, InputText, ValidateInput],
  templateUrl: './editar-cliente.html',
})
export class EditarCliente {
  readonly campos = input.required<FieldTree<ClienteGuardar>>();
  /** Abierto o cerrado; la página lo controla y el modal lo cambia al cerrarse con la X o Esc. */
  readonly visible = model(false);
  readonly guardando = input(false);
  readonly guardar = output<void>();
  readonly cancelar = output<void>();
}
