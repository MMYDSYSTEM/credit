import { Component } from '@angular/core';
import { CatalogoNombre } from '../../../data/catalogo.model';
import { TIPOS_PRESTAMO } from '../../../data/catalogos.definiciones';
import { IMPORTS_PAGINA_CATALOGO, PaginaCatalogo } from '../pagina-catalogo';

/** Catálogo de tipos prestamo: /catalogos/tipos-prestamo */
@Component({
  selector: 'app-tipos-prestamo',
  imports: IMPORTS_PAGINA_CATALOGO,
  templateUrl: '../pagina-catalogo.html',
})
export class TiposPrestamo extends PaginaCatalogo<CatalogoNombre> {
  constructor() {
    super(TIPOS_PRESTAMO);
  }
}
