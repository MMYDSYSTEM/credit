import { debounce, schema } from '@angular/forms/signals';
import { FiltroFestivo, FiltroReporte } from './reporte.model';

/** Espera al escribir en la búsqueda antes de consultar, para no pedir datos con cada tecla. */
const ESPERA_ESCRITURA_MS = 300;

export const validarFiltroReporte = schema<FiltroReporte>((f) => {
  debounce(f.busqueda, ESPERA_ESCRITURA_MS);
});

export const validarFiltroFestivo = schema<FiltroFestivo>((f) => {
  debounce(f.busqueda, ESPERA_ESCRITURA_MS);
});
