import { Component, computed, inject, input, numberAttribute } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { ButtonDirective } from 'primeng/button';
import { formatoFecha, formatoMoneda } from '../../../../../shared/data/formatos';
import { PrestamosService } from '../../../data/prestamos.service';
import { TablaAmortizacion } from '../../components/tabla-amortizacion/tabla-amortizacion';

/** Detalle de un préstamo guardado: /prestamos/:prestamoId */
@Component({
  selector: 'app-detalle-prestamo',
  imports: [RouterLink, ButtonDirective, TablaAmortizacion],
  templateUrl: './detalle-prestamo.html',
})
export class DetallePrestamo {
  private readonly prestamosService = inject(PrestamosService);

  /** Parámetro de la ruta; llega como texto y se convierte a número. */
  readonly prestamoId = input.required({ transform: numberAttribute });

  protected readonly prestamo = rxResource({
    params: () => this.prestamoId(),
    stream: ({ params: id }) => this.prestamosService.obtener(id),
  });

  protected readonly nombreCliente = computed(() => {
    const c = this.prestamo.value()?.cliente;
    return c ? `${c.nombre} ${c.apellidoPaterno} ${c.apellidoMaterno}` : '';
  });

  protected readonly formatoFecha = formatoFecha;
  protected readonly formatoMoneda = formatoMoneda;
}
