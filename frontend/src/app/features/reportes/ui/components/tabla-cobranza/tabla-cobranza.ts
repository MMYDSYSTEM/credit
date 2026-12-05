import { Component, computed, input, output } from '@angular/core';
import { Eye } from '@primeicons/angular';
import { ButtonDirective, ButtonIcon } from 'primeng/button';
import { TableModule } from 'primeng/table';
import { formatoFecha, formatoMoneda } from '../../../../../shared/data/formatos';
import { FilaCobranza } from '../../../data/reporte.model';

/** Tabla de los pagos a cobrar, con el total al pie; avisa qué pago se quiere ver en detalle. */
@Component({
  selector: 'app-tabla-cobranza',
  imports: [ButtonDirective, ButtonIcon, Eye, TableModule],
  templateUrl: './tabla-cobranza.html',
})
export class TablaCobranza {
  readonly filas = input<FilaCobranza[]>([]);
  readonly cargando = input(false);
  readonly verDetalle = output<FilaCobranza>();
  /** Fila cuyo detalle se abrió; se resalta en naranja para no perderla al cerrar el modal. */
  readonly seleccionada = input<FilaCobranza | undefined>();

  protected readonly total = computed(() => this.filas().reduce((total, fila) => total + fila.pago, 0));

  protected readonly formatoFecha = formatoFecha;
  protected readonly formatoMoneda = formatoMoneda;
}
