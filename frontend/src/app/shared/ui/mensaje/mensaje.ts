import { Component, input } from '@angular/core';
import { Message } from 'primeng/message';

/** Alerta con un texto y, si es cerrable, un botón a la derecha para cerrarla. */
@Component({
  selector: 'app-mensaje',
  imports: [Message],
  templateUrl: './mensaje.html',
})
export class Mensaje {
  readonly texto = input.required<string>();
  /** Si es falso, no muestra el botón de cerrar: el mensaje se quita solo cuando ya no aplica. */
  readonly cerrable = input(true);
}
