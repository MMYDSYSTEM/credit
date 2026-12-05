/** Filtro común de los reportes: un solo texto que busca en nombre y apellidos (vacío = sin filtrar). */
export interface FiltroReporte {
  busqueda: string;
}

/** Un pago con estatus Por Pagar: se cobra en el día. */
export interface FilaCobranza {
  prestamoId: number;
  cliente: string;
  numero: number;
  fecha: Date;
  pago: number;
  estatus: string;
}

/** Un día festivo del catálogo, como opción de la lista desplegable de los reportes. */
export interface FestivoReporte {
  dia: number;
  mes: number;
  anio: number;
  /** Como en el catálogo: con esAnual vale solo en su año; sin él, se repite cada año. */
  esAnual: boolean;
  descripcion: string;
  /** Texto de la opción: "25/12 · Navidad", o con año si solo vale en uno. */
  etiqueta: string;
}

/** Filtro de Pagos Anticipados y Pagos Recorridos: la fecha festiva elegida y la búsqueda del cliente. */
export interface FiltroFestivo {
  busqueda: string;
  festivo: FestivoReporte | null;
}

/** Un pago que cae en el festivo elegido y se cobra en otro día (antes si es anticipado, después si es recorrido). */
export interface PagoMovido {
  prestamoId: number;
  cliente: string;
  numero: number;
  /** Fecha original del pago (el festivo). */
  fecha: Date;
  /** NP de la fila que lo cobra; sin valor si se cobra al crear el préstamo. */
  npCobro: number | undefined;
  /** Día al que se movió el cobro (anticipado o recorrido). */
  fechaCobro: Date;
  /** Monto del pago que se movió. */
  monto: number;
}
