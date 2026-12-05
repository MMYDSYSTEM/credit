import { Component } from '@angular/core';
import { PlazoDiario } from '../../../data/catalogo.model';
import { PLAZOS_DIARIOS } from '../../../data/catalogos.definiciones';
import { IMPORTS_PAGINA_CATALOGO, PaginaCatalogo } from '../pagina-catalogo';

/** Catálogo de plazos diarios: /catalogos/plazos-diarios */
@Component({
  selector: 'app-plazos-diarios',
  imports: IMPORTS_PAGINA_CATALOGO,
  templateUrl: '../pagina-catalogo.html',
})
export class PlazosDiarios extends PaginaCatalogo<PlazoDiario> {
  constructor() {
    super(PLAZOS_DIARIOS);
  }
}
