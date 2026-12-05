import { SchemaOrSchemaFn } from '@angular/forms/signals';

/* Registros de cada catálogo, como los devuelve el backend. */

/** Catálogos que solo tienen nombre: tipos de préstamo, tipos de día festivo y estatus. */
export interface CatalogoNombre {
  id: number;
  nombre: string;
}

export interface PlazoDiario {
  id: number;
  dias: number;
  porcentaje: number;
}

export interface NivelPrestamo {
  id: number;
  nombre: string;
  montoMaximo: number;
}

export interface DiaFestivo {
  id: number;
  descripcion: string;
  dia: number;
  mes: number;
  anio: number;
  tipoDiaFestivo: CatalogoNombre | null;
  /** Como en préstamos: marcado vale solo en su año; sin marcar, se repite cada año. */
  esAnual: boolean;
}

/* Definición de cada catálogo: la página genérica arma tabla, formulario y mensajes a partir de ella. */

/** Una columna de la tabla y del detalle, con el valor ya en texto. */
export interface ColumnaCatalogo<T> {
  etiqueta: string;
  valor: (registro: T) => string;
  alinearDerecha?: boolean;
}

export type TipoCampo = 'texto' | 'numero' | 'moneda' | 'opciones' | 'casilla';

/** Un campo del formulario de alta y edición. */
export interface CampoCatalogo {
  clave: string;
  etiqueta: string;
  tipo: TipoCampo;
  /** Solo para tipo 'opciones': catálogo del que salen las opciones de la lista. */
  catalogoOpciones?: string;
  /** Texto de apoyo debajo del campo. */
  ayuda?: string;
}

export interface DefinicionCatalogo<T extends { id: number }> {
  /** Nombre del catálogo en el servicio (y en la API). */
  catalogo: string;
  titulo: string;
  descripcion: string;
  /** Nombre de un registro, para botones y mensajes: "Agregar Tipo de préstamo", "Plazo creado correctamente". */
  singular: string;
  columnas: ColumnaCatalogo<T>[];
  campos: CampoCatalogo[];
  /** Valores con los que abre el formulario de alta. */
  vacio: () => Omit<T, 'id'>;
  validar: SchemaOrSchemaFn<Omit<T, 'id'>>;
  /** Solo se ve la lista: sin agregar, ver detalle, editar ni eliminar. */
  soloLectura?: boolean;
}
