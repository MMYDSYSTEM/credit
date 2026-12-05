import { Component, computed, input } from '@angular/core';
import { TableModule } from 'primeng/table';
import { Mensaje } from '../../../../../shared/ui/mensaje/mensaje';
import { calcularMontos, estatusPago } from '../../../data/amortizacion.calculos';
import { formatoDia, formatoFecha, formatoMoneda } from '../../../../../shared/data/formatos';
import { Amortizacion, Prestamo } from '../../../data/prestamo.model';

@Component({
  selector: 'app-tabla-amortizacion',
  imports: [TableModule, Mensaje],
  templateUrl: './tabla-amortizacion.html',
})
export class TablaAmortizacion {
  readonly prestamo = input.required<Prestamo>();
  /** Filas a mostrar: la tabla estimada al capturar o la guardada en el detalle. */
  readonly amortizaciones = input.required<Amortizacion[]>();
  /** NP de los pagos a resaltar en naranja (el que se cobra, el festivo y donde se cobra…); vacío no resalta ninguno. */
  readonly numerosResaltados = input<number[]>([]);
  /** Muestra los recuadros de resumen arriba y abajo, y el aviso de pago inicial; en false queda solo la tabla. */
  readonly conResumen = input(true);

  private readonly montos = computed(() => calcularMontos(this.prestamo()));
  protected readonly capitalTotal = computed(() => this.montos().capital);
  protected readonly interesTotal = computed(() => this.montos().interes);
  protected readonly pagoTotal = computed(() => this.montos().pago);

  protected readonly formatoFecha = formatoFecha;
  protected readonly formatoDia = formatoDia;

  protected readonly totales = computed(() => {
    const suma = (campo: 'pago' | 'capital' | 'interes' | 'extra') =>
      this.amortizaciones().reduce((total, a) => total + (a[campo] ?? 0), 0);
    return { pago: suma('pago'), capital: suma('capital'), interes: suma('interes'), extra: suma('extra') };
  });

  protected readonly totalesDias = computed(() => this.calcularTotalInhabilesFestivos());

  /** Anticipados sin día anterior aún sin pagar: se cobran al crear el préstamo. */
  protected readonly pagosPorPagar = computed(() =>
    this.amortizaciones().filter(
      (fila) => fila.anticipado && !fila.anticipadoSumado && fila.estatus.id !== estatusPago('Pagado').id,
    ),
  );

  /** Aviso del pago inicial, con la fecha de cada pago que se cobra al crear el préstamo. */
  protected readonly textoPagoInicial = computed(() => {
    const fechas = this.pagosPorPagar().map((fila) => formatoFecha.format(fila.fecha)).join(', ');
    return (
      'Se requiere un pago inicial para que el préstamo quede en estatus Otorgado. ' +
      'Después de crear el préstamo, realiza el cobro del pago anticipado del ' + fechas + '.'
    );
  });

  /**
   * Título que reemplaza los montos de un día que no cobra: un día agregado que solo se saltó es Omitido;
   * un anticipado sin día anterior no lleva título porque sí cobra, al crear el préstamo.
   */
  protected titulo(fila: Amortizacion): string {
    if (fila.agregado && !fila.porCobrar) return 'Omitido';
    if (fila.anticipado && !fila.anticipadoSumado) return '';
    if (fila.inhabil) return 'Inhábil';
    if (fila.anticipado) return 'Anticipado';
    if (fila.recorrido) return 'Recorrido';
    return '';
  }

  protected moneda(valor: number | null): string {
    return valor === null ? '' : formatoMoneda.format(valor);
  }

  /** Lee las amortizaciones y cuenta los días marcados como inhábiles, anticipados y recorridos. */
  private calcularTotalInhabilesFestivos(): { totalInhabiles: number; totalAnticipados: number; totalRecorridos: number } {
    const filas = this.amortizaciones();
    return {
      totalInhabiles: filas.filter((fila) => fila.inhabil).length,
      totalAnticipados: filas.filter((fila) => fila.anticipado).length,
      totalRecorridos: filas.filter((fila) => fila.recorrido).length,
    };
  }
}
