import { Service, inject } from '@angular/core';
import { MessageService } from 'primeng/api';

/** Muestra alertas flotantes en cualquier pantalla. El contenedor <app-alertas> está una sola vez en app.html. */
@Service()
export class AlertasService {
  private readonly mensajes = inject(MessageService);

  exito(texto: string): void {
    this.mensajes.add({ severity: 'success', summary: 'Listo', detail: texto, life: 4000 });
  }

  error(texto: string): void {
    this.mensajes.add({ severity: 'error', summary: 'Error', detail: texto, life: 6000 });
  }
}
