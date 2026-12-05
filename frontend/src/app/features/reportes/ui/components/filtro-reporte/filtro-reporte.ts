import { Component, input } from '@angular/core';
import { FieldTree, FormField } from '@angular/forms/signals';
import { InputText } from 'primeng/inputtext';
import { FiltroReporte } from '../../../data/reporte.model';

/** Búsqueda común de los reportes: un solo campo para nombre o apellidos. */
@Component({
  selector: 'app-filtro-reporte',
  imports: [FormField, InputText],
  templateUrl: './filtro-reporte.html',
})
export class FiltroReporteCampos {
  readonly campos = input.required<FieldTree<FiltroReporte>>();
}
