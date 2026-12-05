import { Component, computed, input } from '@angular/core';
import { FieldTree, FormField } from '@angular/forms/signals';
import { DatePicker } from 'primeng/datepicker';
import { InputNumber } from 'primeng/inputnumber';
import { InputText } from 'primeng/inputtext';
import { Select } from 'primeng/select';
import { ValidateInput } from '../../../../../shared/ui/validate-input/validate-input';
import { NIVELES_PRESTAMO, PLAZOS_DIARIOS, TIPOS_PRESTAMO } from '../../../data/catalogos-prestamo';
import { formatoMoneda } from '../../../../../shared/data/formatos';
import { Prestamo } from '../../../data/prestamo.model';

@Component({
  selector: 'app-condiciones-prestamo',
  imports: [DatePicker, FormField, InputNumber, InputText, Select, ValidateInput],
  templateUrl: './condiciones-prestamo.html',
})
export class CondicionesPrestamo {
  readonly campos = input.required<FieldTree<Prestamo>>();

  protected readonly tiposPrestamo = TIPOS_PRESTAMO;
  protected readonly plazosDiarios = PLAZOS_DIARIOS;
  protected readonly nivelesPrestamo = NIVELES_PRESTAMO;

  protected readonly porcentaje = computed(() => `${this.campos().plazoDiario().value().porcentaje}%`);
  protected readonly montoMaximo = computed(() => formatoMoneda.format(this.campos().nivelPrestamo().value().montoMaximo),);

  protected readonly etiquetaPorcentaje = computed(
    () => `Porcentaje ${this.campos().tipoPrestamo().value().nombre}`,
  );
  
}
