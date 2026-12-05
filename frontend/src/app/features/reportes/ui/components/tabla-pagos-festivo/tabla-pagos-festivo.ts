import { Component, computed, input, output } from '@angular/core';
import { Eye } from '@primeicons/angular';
import { ButtonDirective, ButtonIcon } from 'primeng/button';
import { TableModule } from 'primeng/table';
import { formatoFecha, formatoMoneda } from '../../../../../shared/data/formatos';
import { PagoMovido } from '../../../data/reporte.model';

/** Tabla de los pagos que caen en el festivo elegido (anticipado o recorrido), con el total al pie. */
@Component({
  selector: 'app-tabla-pagos-festivo',
  imports: [ButtonDirective, ButtonIcon, Eye, TableModule],
  templateUrl: './tabla-pagos-festivo.html',
})
export class TablaPagosFestivo {
  readonly filas = input<PagoMovido[]>([]);
  readonly cargando = input(false);
  /** Encabezado de la columna del día en que se cobra: "Fecha De Pago Anticipado" o "Fecha De Pago Recorrido". */
  readonly etiquetaCobro = input.required<string>();
  readonly textoVacio = input('No hay pagos en esta fecha.');
  readonly verDetalle = output<PagoMovido>();
  /** Fila cuyo detalle se abrió; se resalta en naranja para no perderla al cerrar el modal. */
  readonly seleccionada = input<PagoMovido | undefined>();

  protected readonly total = computed(() => this.filas().reduce((total, fila) => total + fila.monto, 0));

  protected readonly formatoFecha = formatoFecha;
  protected readonly formatoMoneda = formatoMoneda;
}
