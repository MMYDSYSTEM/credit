import { NivelPrestamo, PlazoDiario, TipoPrestamo, DiaFestivo, EstatusPago, EstatusPrestamo } from './prestamo.model';

export const TIPOS_PRESTAMO: TipoPrestamo[] = [
  { id: 1, nombre: 'Diario' },
];

export const PLAZOS_DIARIOS: PlazoDiario[] = [
  { id: 1, dias: 30, porcentaje: 20 }
];

export const NIVELES_PRESTAMO: NivelPrestamo[] = [
  { id: 1, nombre: 'Nivel 1', montoMaximo: 2000 },
  { id: 2, nombre: 'Nivel 2', montoMaximo: 3000 },
];

export const DIAS_FESTIVOS: DiaFestivo[] = [
  { id: 1, descripcion: 'Fin de año', dia: 31, mes: 12, anio: 2026, tipoDiaFestivo: { id: 1, nombre: 'Anticipado' }, esAnual: false },
  { id: 2, descripcion: 'Semana Santa', dia: 25, mes: 3, anio: 2026, tipoDiaFestivo: { id: 1, nombre: 'Anticipado' }, esAnual: true },
  { id: 2, descripcion: 'Día 25 de Diciembre', dia: 25, mes: 12, anio: 2026, tipoDiaFestivo: { id: 2, nombre: 'Recorrido' }, esAnual: false },
  { id: 2, descripcion: 'Día 1 Enero', dia: 1, mes: 1, anio: 2026, tipoDiaFestivo: { id: 2, nombre: 'Recorrido' }, esAnual: false },
  { id: 2, descripcion: 'Día 2 Noviembre', dia: 2, mes: 11, anio: 2026, tipoDiaFestivo: { id: 2, nombre: 'Recorrido' }, esAnual: false },
];

export const ESTATUS_PAGO: EstatusPago[] = [
  { id: 1, nombre: 'Pendiente' },
  { id: 2, nombre: 'Por Pagar' },
  { id: 3, nombre: 'Pagado' },
  { id: 4, nombre: 'Atrasado' },
  { id: 5, nombre: 'Por Vencer' },
  { id: 6, nombre: 'Vencidos' },
];

/** Estatus del préstamo: nace Asignado; solo con todos sus pagos cubiertos pasa a Pagado. */
export const ESTATUS_PRESTAMO: EstatusPrestamo[] = [
  { id: 1, nombre: 'Asignado' },
  { id: 2, nombre: 'Activo' },
  { id: 3, nombre: 'Pendiente' },
  { id: 4, nombre: 'Pagado' },
];
