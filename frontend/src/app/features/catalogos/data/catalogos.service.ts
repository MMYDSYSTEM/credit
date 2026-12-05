import { Service, inject } from '@angular/core';
import { Observable, forkJoin, map, of } from 'rxjs';
import { AlmacenMemoria } from '../../../shared/data/almacen-memoria';
import { CampoCatalogo, CatalogoNombre } from './catalogo.model';

/**
 * Catálogos EN MEMORIA mientras no exista la API; cada método indica su reemplazo.
 * Cada catálogo es una colección del almacén con el prefijo "catalogo-" (la llena DatosPrueba al arrancar).
 */
@Service()
export class CatalogosService {
  private readonly almacen = inject(AlmacenMemoria);

  /** Reemplazo: GET /api/catalogos/:catalogo */
  consultar<T extends { id: number }>(catalogo: string): Observable<T[]> {
    return of(this.almacen.leer<T>(this.coleccion(catalogo)));
  }

  /** Reemplazo: POST /api/catalogos/:catalogo */
  agregar<T extends { id: number }>(catalogo: string, registro: Omit<T, 'id'>): Observable<T> {
    return of(this.almacen.agregar<T>(this.coleccion(catalogo), registro));
  }

  /** Reemplazo: PUT /api/catalogos/:catalogo/:id */
  actualizar<T extends { id: number }>(catalogo: string, registro: T): Observable<T> {
    return of(this.almacen.actualizar<T>(this.coleccion(catalogo), registro));
  }

  /** Reemplazo: DELETE /api/catalogos/:catalogo/:id */
  eliminar(catalogo: string, id: number): Observable<void> {
    return of(this.almacen.eliminar(this.coleccion(catalogo), id));
  }

  /** Opciones de las listas del formulario, por clave del campo; pide cada catálogo relacionado. */
  opciones(campos: CampoCatalogo[]): Observable<Record<string, CatalogoNombre[]>> {
    const conOpciones = campos.filter((campo) => campo.catalogoOpciones);
    if (!conOpciones.length) return of({});
    const consultas = conOpciones.map((campo) => this.consultar<CatalogoNombre>(campo.catalogoOpciones!));
    return forkJoin(consultas).pipe(map((listas) => Object.fromEntries(conOpciones.map((c, i) => [c.clave, listas[i]]))));
  }

  private coleccion(catalogo: string): string {
    return `catalogo-${catalogo}`;
  }
}
