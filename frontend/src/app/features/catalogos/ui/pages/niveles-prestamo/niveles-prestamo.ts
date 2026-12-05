import { Component } from '@angular/core';
import { NivelPrestamo } from '../../../data/catalogo.model';
import { NIVELES_PRESTAMO } from '../../../data/catalogos.definiciones';
import { IMPORTS_PAGINA_CATALOGO, PaginaCatalogo } from '../pagina-catalogo';

/** Catálogo de niveles prestamo: /catalogos/niveles-prestamo */
@Component({
  selector: 'app-niveles-prestamo',
  imports: IMPORTS_PAGINA_CATALOGO,
  templateUrl: '../pagina-catalogo.html',
})
export class NivelesPrestamo extends PaginaCatalogo<NivelPrestamo> {
  constructor() {
    super(NIVELES_PRESTAMO);
  }
}
