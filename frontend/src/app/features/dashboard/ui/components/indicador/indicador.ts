import { Component, input } from '@angular/core';

/** Cifra principal del tablero: etiqueta, número grande y un detalle opcional. */
@Component({
  selector: 'app-indicador',
  template: `
    <div class="h-full rounded-border border border-surface-200 bg-surface-0 p-5 dark:border-surface-800 dark:bg-surface-900">
      <p class="text-sm text-muted-color">{{ etiqueta() }}</p>
      <p class="mt-2 text-3xl font-semibold tracking-tight tabular-nums">{{ valor() }}</p>
      @if (detalle()) {
        <p class="mt-1 text-sm text-muted-color">{{ detalle() }}</p>
      }
    </div>
  `,
})
export class Indicador {
  readonly etiqueta = input.required<string>();
  readonly valor = input.required<string>();
  readonly detalle = input('');
}
