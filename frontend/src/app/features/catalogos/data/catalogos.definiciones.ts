import { max, maxLength, min, required, schema } from '@angular/forms/signals';
import { formatoMoneda } from '../../../shared/data/formatos';
import { CatalogoNombre, DefinicionCatalogo, DiaFestivo, NivelPrestamo, PlazoDiario } from './catalogo.model';

/** Validación de los catálogos que solo tienen nombre. */
const validarNombre = schema<Omit<CatalogoNombre, 'id'>>((c) => {
  required(c.nombre, { message: 'El nombre es obligatorio.' });
  maxLength(c.nombre, 60, { message: 'El nombre no puede pasar de 60 caracteres.' });
});

/** Definición de un catálogo de solo nombre; cambian el catálogo y los textos. */
function catalogoDeNombre(catalogo: string, titulo: string, descripcion: string, singular: string): DefinicionCatalogo<CatalogoNombre> {
  return {
    catalogo,
    titulo,
    descripcion,
    singular,
    columnas: [
      { etiqueta: 'ID', valor: (r) => String(r.id) },
      { etiqueta: 'Nombre', valor: (r) => r.nombre },
    ],
    campos: [{ clave: 'nombre', etiqueta: 'Nombre', tipo: 'texto' }],
    vacio: () => ({ nombre: '' }),
    validar: validarNombre,
  };
}

export const TIPOS_PRESTAMO = catalogoDeNombre(
  'tipos-prestamo',
  'Tipos De Préstamo',
  'Formas de cobro de un préstamo.',
  'Tipo de préstamo',
);

/** Solo lectura: los reportes dependen de estos dos tipos (anticipado y recorrido). */
export const TIPOS_DIA_FESTIVO: DefinicionCatalogo<CatalogoNombre> = {
  ...catalogoDeNombre(
    'tipos-dia-festivo',
    'Tipos De Día Festivo',
    'Si el pago de un festivo se cobra antes (anticipado) o después (recorrido).',
    'Tipo de día festivo',
  ),
  soloLectura: true,
};

export const PLAZOS_DIARIOS: DefinicionCatalogo<PlazoDiario> = {
  catalogo: 'plazos-diarios',
  titulo: 'Plazos Diarios',
  descripcion: 'Días que dura un préstamo diario y el porcentaje de interés que cobra.',
  singular: 'Plazo',
  columnas: [
    { etiqueta: 'ID', valor: (r) => String(r.id) },
    { etiqueta: 'Días', valor: (r) => String(r.dias) },
    { etiqueta: 'Porcentaje De Interés', valor: (r) => `${r.porcentaje}%` },
  ],
  campos: [
    { clave: 'dias', etiqueta: 'Días', tipo: 'numero' },
    { clave: 'porcentaje', etiqueta: 'Porcentaje De Interés', tipo: 'numero', ayuda: 'Por ejemplo 20 para 20%.' },
  ],
  vacio: () => ({ dias: 30, porcentaje: 20 }),
  validar: schema<Omit<PlazoDiario, 'id'>>((c) => {
    required(c.dias, { message: 'Los días son obligatorios.' });
    min(c.dias, 1, { message: 'Debe durar al menos 1 día.' });
    required(c.porcentaje, { message: 'El porcentaje es obligatorio.' });
    min(c.porcentaje, 0, { message: 'El porcentaje no puede ser negativo.' });
    max(c.porcentaje, 100, { message: 'El porcentaje no puede pasar de 100.' });
  }),
};

export const NIVELES_PRESTAMO: DefinicionCatalogo<NivelPrestamo> = {
  catalogo: 'niveles-prestamo',
  titulo: 'Niveles De Préstamo',
  descripcion: 'Niveles de cliente y el monto máximo que se le puede prestar en cada uno.',
  singular: 'Nivel',
  columnas: [
    { etiqueta: 'ID', valor: (r) => String(r.id) },
    { etiqueta: 'Nombre', valor: (r) => r.nombre },
    { etiqueta: 'Monto Máximo', valor: (r) => formatoMoneda.format(r.montoMaximo), alinearDerecha: true },
  ],
  campos: [
    { clave: 'nombre', etiqueta: 'Nombre', tipo: 'texto' },
    { clave: 'montoMaximo', etiqueta: 'Monto Máximo', tipo: 'moneda' },
  ],
  vacio: () => ({ nombre: '', montoMaximo: 0 }),
  validar: schema<Omit<NivelPrestamo, 'id'>>((c) => {
    required(c.nombre, { message: 'El nombre es obligatorio.' });
    maxLength(c.nombre, 60, { message: 'El nombre no puede pasar de 60 caracteres.' });
    required(c.montoMaximo, { message: 'El monto máximo es obligatorio.' });
    min(c.montoMaximo, 1, { message: 'El monto máximo debe ser mayor a cero.' });
  }),
};

export const DIAS_FESTIVOS: DefinicionCatalogo<DiaFestivo> = {
  catalogo: 'dias-festivos',
  titulo: 'Días Festivos',
  descripcion: 'Días en que no se cobra: el pago se anticipa o se recorre según su tipo.',
  singular: 'Día festivo',
  columnas: [
    { etiqueta: 'ID', valor: (r) => String(r.id) },
    { etiqueta: 'Descripción', valor: (r) => r.descripcion },
    { etiqueta: 'Fecha', valor: (r) => fechaFestivo(r) },
    { etiqueta: 'Tipo', valor: (r) => r.tipoDiaFestivo?.nombre ?? 'Sin tipo' },
    { etiqueta: 'Vigencia', valor: (r) => (r.esAnual ? `Solo en ${r.anio}` : 'Cada año') },
  ],
  campos: [
    { clave: 'descripcion', etiqueta: 'Descripción', tipo: 'texto' },
    { clave: 'dia', etiqueta: 'Día', tipo: 'numero' },
    { clave: 'mes', etiqueta: 'Mes', tipo: 'numero', ayuda: 'De 1 (enero) a 12 (diciembre).' },
    { clave: 'anio', etiqueta: 'Año', tipo: 'numero' },
    { clave: 'tipoDiaFestivo', etiqueta: 'Tipo', tipo: 'opciones', catalogoOpciones: 'tipos-dia-festivo' },
    { clave: 'esAnual', etiqueta: 'Solo en el año indicado', tipo: 'casilla', ayuda: 'Sin marcar, el festivo se repite cada año.' },
  ],
  vacio: () => ({ descripcion: '', dia: 1, mes: 1, anio: new Date().getFullYear(), tipoDiaFestivo: null, esAnual: false }),
  validar: schema<Omit<DiaFestivo, 'id'>>((c) => {
    required(c.descripcion, { message: 'La descripción es obligatoria.' });
    maxLength(c.descripcion, 60, { message: 'La descripción no puede pasar de 60 caracteres.' });
    required(c.dia, { message: 'El día es obligatorio.' });
    min(c.dia, 1, { message: 'El día va de 1 a 31.' });
    max(c.dia, 31, { message: 'El día va de 1 a 31.' });
    required(c.mes, { message: 'El mes es obligatorio.' });
    min(c.mes, 1, { message: 'El mes va de 1 a 12.' });
    max(c.mes, 12, { message: 'El mes va de 1 a 12.' });
    required(c.anio, { message: 'El año es obligatorio.' });
    min(c.anio, 2000, { message: 'El año debe ser 2000 o posterior.' });
    required(c.tipoDiaFestivo, { message: 'El tipo es obligatorio.' });
  }),
};

/** "25/12" si se repite cada año; "25/12/2026" si vale solo en su año. */
function fechaFestivo({ dia, mes, anio, esAnual }: DiaFestivo): string {
  const diaMes = `${String(dia).padStart(2, '0')}/${String(mes).padStart(2, '0')}`;
  return esAnual ? `${diaMes}/${anio}` : diaMes;
}
