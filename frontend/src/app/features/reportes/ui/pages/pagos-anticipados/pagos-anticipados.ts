import { Component, computed, effect, inject, signal } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { form } from '@angular/forms/signals';
import { FileExcel } from '@primeicons/angular';
import { ButtonDirective, ButtonIcon, ButtonLabel } from 'primeng/button';
import { descargarArchivo } from '../../../../../shared/data/descargar-archivo';
import { crearExcel } from '../../../../../shared/data/excel';
import { formatoFecha, formatoMoneda } from '../../../../../shared/data/formatos';
import { PagoMovido } from '../../../data/reporte.model';
import { columnasPagosFestivo, nombreArchivoReporte } from '../../../data/reporte.excel';
import { crearFiltroFestivo, festivoProximo } from '../../../data/reporte.filtros';
import { validarFiltroFestivo } from '../../../data/reporte.validadores';
import { ReportesService } from '../../../data/reportes.service';
import { DatoDetalle, DetallePago } from '../../components/detalle-pago/detalle-pago';
import { FiltroFestivoCampos } from '../../components/filtro-festivo/filtro-festivo';
import { TablaPagosFestivo } from '../../components/tabla-pagos-festivo/tabla-pagos-festivo';
// Excepción a la regla 4.2.3 (ver README): el detalle usa el préstamo tal como lo devuelve préstamos.
import { PrestamosService } from '../../../../prestamos/data/prestamos.service';

/** Reporte de Pagos Anticipados: /reportes/anticipados */
@Component({
  selector: 'app-pagos-anticipados',
  imports: [ButtonDirective, ButtonIcon, ButtonLabel, DetallePago, FileExcel, FiltroFestivoCampos, TablaPagosFestivo],
  templateUrl: './pagos-anticipados.html',
})
export class PagosAnticipados {
  private readonly reportes = inject(ReportesService);
  private readonly prestamosService = inject(PrestamosService);

  /** Encabezado de la columna del día en que se cobra. */
  protected readonly etiquetaCobro = 'Fecha De Pago Anticipado';
  /** Etiqueta de la lista desplegable de festivos. */
  protected readonly etiquetaFecha = 'Fecha Anticipada';

  /** Fechas de la lista desplegable, de enero a diciembre. */
  protected readonly festivos = rxResource({ stream: () => this.reportes.festivosAnticipados() });

  protected readonly filtro = signal(crearFiltroFestivo());
  protected readonly formularioFiltro = form(this.filtro, validarFiltroFestivo);

  /** Sin fecha elegida no se consulta; se vuelve a pedir al cambiar la fecha o la búsqueda. */
  protected readonly pagos = rxResource({
    params: () => (this.filtro().festivo ? this.filtro() : undefined),
    stream: ({ params: filtro }) => this.reportes.pagosAnticipados(filtro),
  });

  /** Préstamo elegido en la tabla; se pide al abrir el modal. */
  protected readonly pagoSeleccionado = signal<PagoMovido | undefined>(undefined);
  protected readonly detalleVisible = signal(false);

  /** Reemplazo: GET /api/prestamos/:id (el mismo que usa el detalle del préstamo). */
  protected readonly prestamoDelPago = rxResource({
    params: () => this.pagoSeleccionado()?.prestamoId,
    stream: ({ params: id }) => this.prestamosService.obtener(id),
  });

  /** Encabezado del modal con los datos del registro elegido. */
  protected readonly datosDelPago = computed<DatoDetalle[]>(() => {
    const p = this.pagoSeleccionado();
    if (!p) return [];
    return [
      { etiqueta: 'Folio Préstamo', valor: String(p.prestamoId) },
      { etiqueta: 'Cliente', valor: p.cliente },
      { etiqueta: 'NP', valor: String(p.numero) },
      { etiqueta: 'Fecha De Pago', valor: formatoFecha.format(p.fecha) },
      { etiqueta: this.etiquetaCobro, valor: `${formatoFecha.format(p.fechaCobro)}${p.npCobro ? ` (NP ${p.npCobro})` : ' (al crear el préstamo)'}` },
      { etiqueta: 'Monto', valor: formatoMoneda.format(p.monto) },
    ];
  });

  /** Resalta el pago del festivo y el pago donde se cobra. */
  protected readonly numerosResaltados = computed(() => {
    const p = this.pagoSeleccionado();
    return p ? [p.numero, ...(p.npCobro ? [p.npCobro] : [])] : [];
  });

  constructor() {
    // Al cargar la lista, abre con el festivo más próximo a hoy.
    effect(() => {
      const festivos = this.festivos.value();
      if (festivos && !this.filtro().festivo) this.formularioFiltro.festivo().value.set(festivoProximo(festivos));
    });
  }

  /** Descarga en Excel lo que muestra la tabla; el archivo lleva la fecha festiva elegida. */
  protected descargarExcel(): void {
    const festivo = this.filtro().festivo;
    const libro = crearExcel('Pagos Anticipados', columnasPagosFestivo(this.etiquetaCobro), this.pagos.value() ?? []);
    const fecha = festivo ? new Date(festivo.anio, festivo.mes - 1, festivo.dia) : new Date();
    descargarArchivo(libro, nombreArchivoReporte('pagos-anticipados', fecha));
  }

  protected verDetalle(pago: PagoMovido): void {
    this.pagoSeleccionado.set(pago);
    this.detalleVisible.set(true);
  }
}
