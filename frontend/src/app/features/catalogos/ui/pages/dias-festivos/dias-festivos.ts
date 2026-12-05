import { Component } from '@angular/core';
import { DiaFestivo } from '../../../data/catalogo.model';
import { DIAS_FESTIVOS } from '../../../data/catalogos.definiciones';
import { IMPORTS_PAGINA_CATALOGO, PaginaCatalogo } from '../pagina-catalogo';

/** Catálogo de dias festivos: /catalogos/dias-festivos */
@Component({
  selector: 'app-dias-festivos',
  imports: IMPORTS_PAGINA_CATALOGO,
  templateUrl: '../pagina-catalogo.html',
})
export class DiasFestivos extends PaginaCatalogo<DiaFestivo> {
  constructor() {
    super(DIAS_FESTIVOS);
  }
}
