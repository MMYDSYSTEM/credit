import { FestivoReporte, FiltroFestivo, FiltroReporte } from './reporte.model';

/** Filtro con el que abre cada reporte: sin búsqueda, muestra todo lo del día. */
export function crearFiltroInicial(): FiltroReporte {
  return { busqueda: '' };
}

/** Filtro con el que abren Pagos Anticipados y Recorridos; la fecha festiva se elige al cargar la lista. */
export function crearFiltroFestivo(): FiltroFestivo {
  return { busqueda: '', festivo: null };
}

/** El festivo más cercano a partir de hoy (por mes y día); si ya pasaron todos en el año, el primero de enero en adelante. */
export function festivoProximo(festivos: FestivoReporte[], hoy = new Date()): FestivoReporte | null {
  const mesDiaHoy = (hoy.getMonth() + 1) * 100 + hoy.getDate();
  return festivos.find((f) => f.mes * 100 + f.dia >= mesDiaHoy) ?? festivos[0] ?? null;
}
