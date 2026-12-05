import { Component } from '@angular/core';
import { CatalogoNombre } from '../../../data/catalogo.model';
import { TIPOS_DIA_FESTIVO } from '../../../data/catalogos.definiciones';
import { IMPORTS_PAGINA_CATALOGO, PaginaCatalogo } from '../pagina-catalogo';

/** Catálogo de tipos dia festivo: /catalogos/tipos-dia-festivo */
@Component({
  selector: 'app-tipos-dia-festivo',
  imports: IMPORTS_PAGINA_CATALOGO,
  templateUrl: '../pagina-catalogo.html',
})
export class TiposDiaFestivo extends PaginaCatalogo<CatalogoNombre> {
  constructor() {
    super(TIPOS_DIA_FESTIVO);
  }
}
