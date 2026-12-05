import { Component, ElementRef, afterRenderEffect, inject, input, model } from '@angular/core';
import { Dialog } from 'primeng/dialog';
// Excepción a la regla 4.2.3 (ver README): la tabla de amortización es la misma que muestra préstamos.
import { PrestamoGuardado } from '../../../../prestamos/data/prestamo.model';
import { TablaAmortizacion } from '../../../../prestamos/ui/components/tabla-amortizacion/tabla-amortizacion';

/** Un dato del encabezado del modal, ya con formato. */
export interface DatoDetalle {
  etiqueta: string;
  valor: string;
}

/**
 * Modal de los reportes: datos del registro elegido y la tabla de amortización de su préstamo,
 * con los pagos indicados resaltados en naranja.
 */
@Component({
  selector: 'app-detalle-pago',
  imports: [Dialog, TablaAmortizacion],
  templateUrl: './detalle-pago.html',
})
export class DetallePago {
  readonly titulo = input('Detalle Del Pago');
  readonly datos = input<DatoDetalle[]>([]);
  readonly prestamo = input<PrestamoGuardado | undefined>();
  readonly numerosResaltados = input<number[]>([]);
  readonly cargando = input(false);
  /** Abierto o cerrado; la página lo controla y el modal lo cambia al cerrarse. */
  readonly visible = model(false);

  private readonly elemento = inject(ElementRef<HTMLElement>);

  constructor() {
    // Al abrir el modal con la tabla cargada, lleva a la vista el primer pago resaltado.
    afterRenderEffect(() => {
      if (!this.visible() || this.cargando() || !this.prestamo() || !this.numerosResaltados().length) return;
      this.pagoResaltado()?.scrollIntoView({ block: 'center' });
    });
  }

  /** El modal se dibuja fuera del componente (en el body), por eso se busca en el documento. */
  private pagoResaltado(): HTMLElement | null {
    return this.elemento.nativeElement.ownerDocument.querySelector('[data-resaltado]');
  }
}
