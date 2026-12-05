import { Component, input, output } from '@angular/core';
import { Eye, Pencil, Trash } from '@primeicons/angular';
import { ButtonDirective, ButtonIcon } from 'primeng/button';
import { TableModule } from 'primeng/table';
import { ColumnaCatalogo } from '../../../data/catalogo.model';

/** Listado de un catálogo, con paginación y las acciones de detalle, editar y eliminar por registro. */
@Component({
  selector: 'app-tabla-catalogo',
  imports: [ButtonDirective, ButtonIcon, Eye, Pencil, TableModule, Trash],
  templateUrl: './tabla-catalogo.html',
})
export class TablaCatalogo<T extends { id: number }> {
  readonly registros = input<T[]>([]);
  readonly columnas = input.required<ColumnaCatalogo<T>[]>();
  readonly cargando = input(false);
  /** Sin la columna de ver, editar y eliminar, para catálogos de solo lectura. */
  readonly conAcciones = input(true);

  readonly ver = output<T>();
  readonly editar = output<T>();
  readonly eliminar = output<T>();
}
