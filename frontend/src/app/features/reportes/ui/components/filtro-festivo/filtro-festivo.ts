import { Component, input } from '@angular/core';
import { FieldTree, FormField } from '@angular/forms/signals';
import { InputText } from 'primeng/inputtext';
import { Select } from 'primeng/select';
import { FestivoReporte, FiltroFestivo } from '../../../data/reporte.model';

/** Filtro de Pagos Anticipados y Recorridos: lista desplegable de fechas festivas y búsqueda del cliente. */
@Component({
  selector: 'app-filtro-festivo',
  imports: [FormField, InputText, Select],
  templateUrl: './filtro-festivo.html',
})
export class FiltroFestivoCampos {
  readonly campos = input.required<FieldTree<FiltroFestivo>>();
  /** Fechas de la lista, ya ordenadas de enero a diciembre. */
  readonly festivos = input<FestivoReporte[]>([]);
  /** Texto de la etiqueta de la lista: "Fecha Anticipada" o "Fecha Recorrida". */
  readonly etiquetaFecha = input.required<string>();
}
