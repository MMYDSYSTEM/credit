import { ColumnaExcel } from '../../../shared/data/excel';
import { FilaCobranza, PagoMovido } from './reporte.model';

/** Columnas del Excel de Lista Cobranza, en el mismo orden que la tabla (sin Acciones). */
export const COLUMNAS_COBRANZA: ColumnaExcel<FilaCobranza>[] = [
  { titulo: 'Folio Préstamo', valor: (f) => f.prestamoId, formato: 'numero', ancho: 16 },
  { titulo: 'Cliente', valor: (f) => f.cliente, ancho: 36 },
  { titulo: 'NP', valor: (f) => f.numero, formato: 'numero', ancho: 8 },
  { titulo: 'Fecha', valor: (f) => f.fecha, formato: 'fecha', ancho: 12 },
  { titulo: 'Pago', valor: (f) => f.pago, formato: 'moneda', ancho: 14, sumar: true },
  { titulo: 'Estatus', valor: (f) => f.estatus, ancho: 14 },
];

/** Columnas del Excel de Pagos Anticipados y Recorridos; la del cobro lleva el título de cada reporte. */
export function columnasPagosFestivo(etiquetaCobro: string): ColumnaExcel<PagoMovido>[] {
  return [
    { titulo: 'Folio Préstamo', valor: (f) => f.prestamoId, formato: 'numero', ancho: 16 },
    { titulo: 'Cliente', valor: (f) => f.cliente, ancho: 36 },
    { titulo: 'NP', valor: (f) => f.numero, formato: 'numero', ancho: 8 },
    { titulo: 'Fecha De Pago', valor: (f) => f.fecha, formato: 'fecha', ancho: 14 },
    { titulo: etiquetaCobro, valor: (f) => f.fechaCobro, formato: 'fecha', ancho: 26 },
    { titulo: 'Monto', valor: (f) => f.monto, formato: 'moneda', ancho: 14, sumar: true },
  ];
}

/** "lista-cobranza" y 05/12/2026 → lista-cobranza-2026-12-05.xlsx */
export function nombreArchivoReporte(reporte: string, fecha = new Date()): string {
  const dia = `${fecha.getFullYear()}-${String(fecha.getMonth() + 1).padStart(2, '0')}-${String(fecha.getDate()).padStart(2, '0')}`;
  return `${reporte}-${dia}.xlsx`;
}
