import { Service } from '@angular/core';

/**
 * Colecciones en memoria que hacen de base de datos mientras no exista la API.
 * Genérico: no conoce el negocio. Se borra al conectar la API. Los datos se pierden al recargar.
 */
@Service()
export class AlmacenMemoria {
  private readonly colecciones = new Map<string, { id: number }[]>();

  /** Copia de los registros de la colección; quien la recibe no puede alterar lo guardado. */
  leer<T extends { id: number }>(coleccion: string): T[] {
    return structuredClone((this.colecciones.get(coleccion) ?? []) as T[]);
  }

  /** Guarda el registro con un id nuevo y devuelve una copia de lo guardado. */
  agregar<T extends { id: number }>(coleccion: string, registro: Omit<T, 'id'>): T {
    const guardado = { ...registro, id: this.siguienteId(coleccion) } as T;
    this.colecciones.set(coleccion, [...(this.colecciones.get(coleccion) ?? []), guardado]);
    return structuredClone(guardado);
  }

  /** Reemplaza el registro con el mismo id y devuelve una copia de lo guardado. */
  actualizar<T extends { id: number }>(coleccion: string, registro: T): T {
    const registros = (this.colecciones.get(coleccion) ?? []).map((r) => (r.id === registro.id ? registro : r));
    this.colecciones.set(coleccion, registros);
    return structuredClone(registro);
  }

  /** Quita el registro con el id indicado. */
  eliminar(coleccion: string, id: number): void {
    this.colecciones.set(coleccion, (this.colecciones.get(coleccion) ?? []).filter((r) => r.id !== id));
  }

  /** Consecutivo por colección, como una base de datos: el mayor id más uno, para no repetir ids tras eliminar. */
  private siguienteId(coleccion: string): number {
    return Math.max(0, ...(this.colecciones.get(coleccion) ?? []).map((r) => r.id)) + 1;
  }
}
