import { Component, input } from '@angular/core';
import { FieldTree, FormField } from '@angular/forms/signals';
import { InputText } from 'primeng/inputtext';
import { ValidateInput } from '../../../../../shared/ui/validate-input/validate-input';
import { DatosCliente } from '../../../data/prestamo.model';

@Component({
  selector: 'app-registro-cliente',
  imports: [FormField, InputText, ValidateInput],
  templateUrl: './registro-cliente.html',
})
export class RegistroCliente {
  readonly campos = input.required<FieldTree<DatosCliente>>();
}
