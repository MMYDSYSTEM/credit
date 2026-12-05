import { Component, input, model } from '@angular/core';
import { Dialog } from 'primeng/dialog';
import { ColumnaCatalogo } from '../../../data/catalogo.model';

/** Modal de solo lectura con los datos de un registro del catálogo. */
@Component({
  selector: 'app-detalle-catalogo',
  imports: [Dialog],
  templateUrl: './detalle-catalogo.html',
})
export class DetalleCatalogo<T extends { id: number }> {
  readonly titulo = input.required<string>();
  readonly columnas = input.required<ColumnaCatalogo<T>[]>();
  readonly registro = input<T | undefined>();
  /** Abierto o cerrado; la página lo controla y el modal lo cambia al cerrarse. */
  readonly visible = model(false);
}
