import { Directive, WritableSignal, computed, inject, signal } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { FieldTree, form } from '@angular/forms/signals';
import { Plus } from '@primeicons/angular';
import { ButtonDirective, ButtonIcon, ButtonLabel } from 'primeng/button';
import { Observable } from 'rxjs';
import { AlertasService } from '../../../../shared/ui/alertas/alertas.service';
import { DefinicionCatalogo } from '../../data/catalogo.model';
import { CatalogosService } from '../../data/catalogos.service';
import { ConfirmarEliminacion } from '../components/confirmar-eliminacion/confirmar-eliminacion';
import { DetalleCatalogo } from '../components/detalle-catalogo/detalle-catalogo';
import { FormularioCatalogo } from '../components/formulario-catalogo/formulario-catalogo';
import { TablaCatalogo } from '../components/tabla-catalogo/tabla-catalogo';

/** Lo que importa cada página de catálogo para usar la plantilla común pagina-catalogo.html. */
export const IMPORTS_PAGINA_CATALOGO = [
  ButtonDirective,
  ButtonIcon,
  ButtonLabel,
  ConfirmarEliminacion,
  DetalleCatalogo,
  FormularioCatalogo,
  Plus,
  TablaCatalogo,
];

/**
 * Lógica común de las páginas de catálogo: listar, ver detalle, agregar, editar y eliminar.
 * Cada página solo indica su definición (columnas, campos, validaciones y textos).
 */
@Directive()
export abstract class PaginaCatalogo<T extends { id: number }> {
  private readonly catalogos = inject(CatalogosService);
  private readonly alertas = inject(AlertasService);

  protected readonly registros = rxResource({
    stream: () => this.catalogos.consultar<T>(this.definicion.catalogo),
  });

  /** Opciones de las listas del formulario (por ejemplo, los tipos de día festivo). */
  protected readonly opciones = rxResource({
    stream: () => this.catalogos.opciones(this.definicion.campos),
  });

  protected readonly datos: WritableSignal<Omit<T, 'id'>>;
  protected readonly formulario: FieldTree<Omit<T, 'id'>>;

  /** Id del registro en edición; sin valor, el formulario está dando de alta. */
  protected readonly idEditado = signal<number | undefined>(undefined);
  /** Registro elegido para ver su detalle o eliminarlo. */
  protected readonly seleccionado = signal<T | undefined>(undefined);
  protected readonly formularioVisible = signal(false);
  protected readonly detalleVisible = signal(false);
  protected readonly eliminarVisible = signal(false);
  protected readonly guardando = signal(false);

  protected readonly tituloFormulario = computed(() =>
    this.idEditado() ? `Editar ${this.definicion.singular}` : `Agregar ${this.definicion.singular}`,
  );
  protected readonly textoEliminar = computed(() => {
    const registro = this.seleccionado();
    const nombre = registro ? this.definicion.columnas[1]?.valor(registro) : '';
    return `¿Eliminar ${this.definicion.singular.toLowerCase()} "${nombre}"?`;
  });

  constructor(protected readonly definicion: DefinicionCatalogo<T>) {
    this.datos = signal(definicion.vacio());
    this.formulario = form(this.datos, definicion.validar);
  }

  protected agregar(): void {
    this.idEditado.set(undefined);
    this.datos.set(this.definicion.vacio());
    this.formulario().reset();
    this.formularioVisible.set(true);
  }

  protected editar({ id, ...datos }: T): void {
    this.idEditado.set(id);
    this.datos.set(datos as Omit<T, 'id'>);
    this.formulario().reset();
    this.formularioVisible.set(true);
  }

  protected ver(registro: T): void {
    this.seleccionado.set(registro);
    this.detalleVisible.set(true);
  }

  protected pedirEliminar(registro: T): void {
    this.seleccionado.set(registro);
    this.eliminarVisible.set(true);
  }

  /** Valida y guarda: alta si no hay id en edición; si lo hay, actualiza. */
  protected guardar(): void {
    this.formulario().markAsTouched();
    if (this.formulario().invalid()) return;

    const id = this.idEditado();
    const accion = id ? 'actualizado' : 'creado';
    this.ejecutar(this.guardarRegistro(id), () => {
      this.formularioVisible.set(false);
      this.alertas.exito(`${this.definicion.singular} ${accion} correctamente.`);
    }, `No se pudo guardar el ${this.definicion.singular.toLowerCase()}.`);
  }

  protected confirmarEliminar(): void {
    const registro = this.seleccionado();
    if (!registro) return;

    this.ejecutar(this.catalogos.eliminar(this.definicion.catalogo, registro.id), () => {
      this.eliminarVisible.set(false);
      this.alertas.exito(`${this.definicion.singular} eliminado correctamente.`);
    }, `No se pudo eliminar el ${this.definicion.singular.toLowerCase()}.`);
  }

  private guardarRegistro(id: number | undefined): Observable<T> {
    return id
      ? this.catalogos.actualizar<T>(this.definicion.catalogo, { ...this.datos(), id } as T)
      : this.catalogos.agregar<T>(this.definicion.catalogo, this.datos());
  }

  /** Corre la petición; al terminar bien vuelve a pedir el listado y avisa; si falla, muestra el error. */
  private ejecutar(peticion: Observable<unknown>, alTerminar: () => void, textoError: string): void {
    this.guardando.set(true);
    peticion.subscribe({
      next: () => {
        this.guardando.set(false);
        this.registros.reload();
        alTerminar();
      },
      error: () => {
        this.guardando.set(false);
        this.alertas.error(textoError);
      },
    });
  }
}
