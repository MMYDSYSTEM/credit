import { Component, afterRenderEffect, computed, contentChild, input, signal } from '@angular/core';
import { FormField } from '@angular/forms/signals';
import { Message } from 'primeng/message';
import { mensajeDeError } from '../../data/mensajes-error';

let siguienteId = 0;
const CAMPO_EDITABLE = 'input:not([type=hidden]), textarea, select, [role=combobox]';
const BORDE_SIN_ERROR = {
  '--p-inputtext-invalid-border-color': 'var(--p-inputtext-border-color)',
  '--p-textarea-invalid-border-color': 'var(--p-textarea-border-color)',
  '--p-select-invalid-border-color': 'var(--p-select-border-color)',
};

@Component({
  selector: 'app-validate-input',
  imports: [Message],
  templateUrl: './validate-input.html',
  host: { '[style]': 'mostrarError() ? null : bordeSinError' },
})
export class ValidateInput {
  readonly etiqueta = input('');

  protected readonly bordeSinError = BORDE_SIN_ERROR;

  private readonly control = contentChild(FormField, { descendants: true });
  private readonly idBase = `validate-input-${++siguienteId}`;
  protected readonly idError = `${this.idBase}-error`;
  protected readonly idEtiqueta = `${this.idBase}-etiqueta`;
  protected readonly idCampo = signal(this.idBase);

  private readonly error = computed(() => {
    const c = this.control();
    return c?.state().touched() ? c.errors()[0] : undefined;
  });
  protected readonly mostrarError = computed(() => !!this.error());
  protected readonly mensaje = computed(() => {
    const e = this.error();
    return e ? mensajeDeError(e) : '';
  });

  constructor() {
    afterRenderEffect(() => {
      const host = this.control()?.element;
      const campo = host?.matches(CAMPO_EDITABLE) ? host : host?.querySelector<HTMLElement>(CAMPO_EDITABLE);
      if (!campo) return;

      campo.id ||= this.idBase;
      this.idCampo.set(campo.id);
      if (this.etiqueta()) campo.setAttribute('aria-labelledby', this.idEtiqueta);

      const conError = this.mostrarError();
      campo.setAttribute('aria-invalid', String(conError));
      if (conError) campo.setAttribute('aria-describedby', this.idError);
      else campo.removeAttribute('aria-describedby');
    });
  }
}
