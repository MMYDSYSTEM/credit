import { Component, input, model, output } from '@angular/core';
import { FieldTree, FormField } from '@angular/forms/signals';
import { ButtonDirective } from 'primeng/button';
import { Dialog } from 'primeng/dialog';
import { InputNumber } from 'primeng/inputnumber';
import { InputText } from 'primeng/inputtext';
import { Select } from 'primeng/select';
import { ValidateInput } from '../../../../../shared/ui/validate-input/validate-input';
import { CampoCatalogo, CatalogoNombre } from '../../../data/catalogo.model';

/** Modal de alta y edición de un registro: dibuja los campos que indica la definición del catálogo. */
@Component({
  selector: 'app-formulario-catalogo',
  imports: [ButtonDirective, Dialog, FormField, InputNumber, InputText, Select, ValidateInput],
  templateUrl: './formulario-catalogo.html',
})
export class FormularioCatalogo {
  readonly titulo = input.required<string>();
  readonly campos = input.required<CampoCatalogo[]>();
  /**
   * Formulario que arma la página; aquí solo se conectan sus campos por clave.
   * Llega sin tipo porque cada catálogo tiene campos distintos; la definición dice cuáles existen.
   */
  readonly formulario = input.required<unknown>();
  /** Opciones de las listas, por clave del campo. */
  readonly opciones = input<Record<string, CatalogoNombre[]>>({});
  readonly guardando = input(false);
  /** Abierto o cerrado; la página lo controla y el modal lo cambia al cerrarse. */
  readonly visible = model(false);

  readonly guardar = output<void>();

  /* Campo del formulario por su clave, con el tipo de valor que indica la definición (que garantiza que existe). */
  protected campoTexto(clave: string): FieldTree<string> {
    return this.campo(clave);
  }

  protected campoNumero(clave: string): FieldTree<number> {
    return this.campo(clave);
  }

  protected campoOpcion(clave: string): FieldTree<CatalogoNombre | null> {
    return this.campo(clave);
  }

  protected campoCasilla(clave: string): FieldTree<boolean> {
    return this.campo(clave);
  }

  private campo<V>(clave: string): FieldTree<V> {
    return (this.formulario() as Record<string, FieldTree<V>>)[clave];
  }
}
