import { Component, computed, input } from '@angular/core';
import { Segmento } from '../../../data/dashboard.model';

const PORCENTAJE = new Intl.NumberFormat('es-MX', { style: 'percent', maximumFractionDigits: 0 });
const NUMERO = new Intl.NumberFormat('es-MX');

/** Partes de un total en una barra delgada, con leyenda que siempre dice nombre, cantidad y porcentaje. */
@Component({
  selector: 'app-barra-segmentada',
  template: `
    <div class="flex h-3 w-full gap-0.5 overflow-hidden rounded-full" role="img" [attr.aria-label]="descripcion()">
      @for (s of partes(); track s.etiqueta) {
        @if (s.valor > 0) {
          <div class="h-full first:rounded-l-full last:rounded-r-full" [style.flex-grow]="s.valor" [style.background]="s.color" [title]="s.etiqueta + ': ' + s.texto"></div>
        }
      }
    </div>
    <ul class="mt-4 grid gap-3 sm:grid-cols-3">
      @for (s of partes(); track s.etiqueta) {
        <li class="flex items-start gap-2">
          <span class="mt-1.5 size-2.5 shrink-0 rounded-full" [style.background]="s.color"></span>
          <span>
            <span class="block text-sm text-muted-color">{{ s.etiqueta }}</span>
            <span class="block font-semibold tabular-nums">{{ s.texto }} <span class="font-normal text-muted-color">· {{ s.porcentaje }}</span></span>
          </span>
        </li>
      }
    </ul>
  `,
})
export class BarraSegmentada {
  readonly segmentos = input<Segmento[]>([]);

  private readonly total = computed(() => this.segmentos().reduce((t, s) => t + s.valor, 0));

  protected readonly partes = computed(() =>
    this.segmentos().map((s) => ({
      ...s,
      texto: NUMERO.format(s.valor),
      porcentaje: PORCENTAJE.format(this.total() ? s.valor / this.total() : 0),
    })),
  );

  protected readonly descripcion = computed(() => this.partes().map((p) => `${p.etiqueta}: ${p.texto} (${p.porcentaje})`).join(', '));
}
