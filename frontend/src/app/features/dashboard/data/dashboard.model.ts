/** Un pago del préstamo, solo lo que el dashboard necesita. */
export interface PagoDashboard {
  fecha: Date;
  pago: number;
  estatus: string;
}

/** Un préstamo con sus pagos, como lo devuelve el backend para el dashboard. */
export interface PrestamoDashboard {
  id: number;
  fechaCreacion: Date;
  monto: number;
  nivel: string;
  plazoDias: number;
  estatus: string;
  pagos: PagoDashboard[];
}

/** Cifras principales del tablero. */
export interface Indicadores {
  clientes: number;
  prestamosActivos: number;
  prestamosPagados: number;
  montoColocado: number;
  cobrado: number;
  porCobrar: number;
  cobranzaHoy: number;
  pagosHoy: number;
}

/** Un dato de una gráfica: su etiqueta y su valor. */
export interface Punto {
  etiqueta: string;
  valor: number;
}

/** Un día de la gráfica de cobranza. */
export interface PuntoFecha {
  fecha: Date;
  valor: number;
}

/** Parte de un total, para la barra segmentada. */
export interface Segmento {
  etiqueta: string;
  valor: number;
  /** Variable CSS del color: --serie-1, --serie-2… */
  color: string;
}

export type Formato = 'moneda' | 'numero';

export type Metrica = 'montoPrestado' | 'prestamos' | 'cobrado' | 'porCobrar';
export type Agrupacion = 'mes' | 'nivel' | 'plazo' | 'estatus';
export type MetricaCobranza = 'monto' | 'pagos';

/** Una opción de las listas de análisis. */
export interface Opcion<T> {
  valor: T;
  etiqueta: string;
}
