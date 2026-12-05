import { Component, computed, inject, signal } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { form } from '@angular/forms/signals';
import { FileExcel } from '@primeicons/angular';
import { ButtonDirective, ButtonIcon, ButtonLabel } from 'primeng/button';
import { descargarArchivo } from '../../../../../shared/data/descargar-archivo';
import { formatoFecha, formatoMoneda } from '../../../../../shared/data/formatos';
import { crearExcel } from '../../../../../shared/data/excel';
import { COLUMNAS_COBRANZA, nombreArchivoReporte } from '../../../data/reporte.excel';
import { FilaCobranza } from '../../../data/reporte.model';
import { crearFiltroInicial } from '../../../data/reporte.filtros';
import { validarFiltroReporte } from '../../../data/reporte.validadores';
import { ReportesService } from '../../../data/reportes.service';
import { DatoDetalle, DetallePago } from '../../components/detalle-pago/detalle-pago';
import { FiltroReporteCampos } from '../../components/filtro-reporte/filtro-reporte';
import { TablaCobranza } from '../../components/tabla-cobranza/tabla-cobranza';
// Excepción a la regla 4.2.3 (ver README): el detalle usa el préstamo tal como lo devuelve préstamos.
import { PrestamosService } from '../../../../prestamos/data/prestamos.service';

/** Reporte de los pagos Por Pagar, que se cobran en el día: /reportes/cobranza */
@Component({
  selector: 'app-lista-cobranza',
  imports: [ButtonDirective, ButtonIcon, ButtonLabel, DetallePago, FileExcel, FiltroReporteCampos, TablaCobranza],
  templateUrl: './lista-cobranza.html',
})
export class ListaCobranza {
  private readonly reportes = inject(ReportesService);
  private readonly prestamosService = inject(PrestamosService);

  protected readonly filtro = signal(crearFiltroInicial());
  protected readonly formularioFiltro = form(this.filtro, validarFiltroReporte);

  /** Se vuelve a pedir al cambiar la búsqueda (con espera al escribir). */
  protected readonly cobranza = rxResource({
    params: () => this.filtro(),
    stream: ({ params: filtro }) => this.reportes.listaCobranza(filtro),
  });

  /** Pago elegido en la tabla; su préstamo se pide al abrir el modal. */
  protected readonly pagoSeleccionado = signal<FilaCobranza | undefined>(undefined);
  protected readonly detalleVisible = signal(false);

  /** Encabezado del modal con los datos del pago elegido. */
  protected readonly datosDelPago = computed<DatoDetalle[]>(() => {
    const p = this.pagoSeleccionado();
    if (!p) return [];
    return [
      { etiqueta: 'Folio Préstamo', valor: String(p.prestamoId) },
      { etiqueta: 'Cliente', valor: p.cliente },
      { etiqueta: 'NP', valor: String(p.numero) },
      { etiqueta: 'Fecha', valor: formatoFecha.format(p.fecha) },
      { etiqueta: 'Pago', valor: formatoMoneda.format(p.pago) },
      { etiqueta: 'Estatus', valor: p.estatus },
    ];
  });

  /** Resalta el pago que se está cobrando. */
  protected readonly numerosResaltados = computed(() => {
    const p = this.pagoSeleccionado();
    return p ? [p.numero] : [];
  });

  /** Reemplazo: GET /api/prestamos/:id (el mismo que usa el detalle del préstamo). */
  protected readonly prestamoDelPago = rxResource({
    params: () => this.pagoSeleccionado()?.prestamoId,
    stream: ({ params: id }) => this.prestamosService.obtener(id),
  });

  /** Descarga en Excel lo que muestra la tabla, con la búsqueda aplicada. */
  protected descargarExcel(): void {
    const libro = crearExcel('Lista Cobranza', COLUMNAS_COBRANZA, this.cobranza.value() ?? []);
    descargarArchivo(libro, nombreArchivoReporte('lista-cobranza'));
  }

  protected verDetalle(pago: FilaCobranza): void {
    this.pagoSeleccionado.set(pago);
    this.detalleVisible.set(true);
  }
}
