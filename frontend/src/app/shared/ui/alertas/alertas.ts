import { Component } from '@angular/core';
import { Toast } from 'primeng/toast';

/** Contenedor de las alertas; se coloca una sola vez en app.html. */
@Component({
  selector: 'app-alertas',
  imports: [Toast],
  template: '<p-toast position="top-right" />',
})
export class Alertas {}
