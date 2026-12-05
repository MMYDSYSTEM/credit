import { crearZip } from './zip';

/**
 * Genera un libro de Excel (.xlsx) de una hoja a partir de filas y columnas. Genérico: no conoce el negocio.
 * Formatos: texto, número, moneda ($#,##0.00) y fecha (dd/mm/aaaa). Las columnas con `sumar` llevan total al pie.
 */

export type FormatoExcel = 'texto' | 'numero' | 'moneda' | 'fecha';

export interface ColumnaExcel<T> {
  titulo: string;
  valor: (fila: T) => string | number | Date;
  formato?: FormatoExcel;
  /** Ancho en caracteres. */
  ancho?: number;
  /** Agrega al pie la suma de la columna. */
  sumar?: boolean;
}

/** Índices de estilo definidos en styles.xml. */
const ESTILO = { normal: 0, negritas: 1, moneda: 2, fecha: 3, monedaNegritas: 4 };
const EXCEL_DIA_CERO = Date.UTC(1899, 11, 30);
const MS_POR_DIA = 86_400_000;

export function crearExcel<T>(hoja: string, columnas: ColumnaExcel<T>[], filas: T[]): Blob {
  return crearZip([
    { nombre: '[Content_Types].xml', contenido: TIPOS_CONTENIDO },
    { nombre: '_rels/.rels', contenido: RELACIONES },
    { nombre: 'xl/workbook.xml', contenido: libro(hoja) },
    { nombre: 'xl/_rels/workbook.xml.rels', contenido: RELACIONES_LIBRO },
    { nombre: 'xl/styles.xml', contenido: ESTILOS },
    { nombre: 'xl/worksheets/sheet1.xml', contenido: hojaXml(columnas, filas) },
  ]);
}

function hojaXml<T>(columnas: ColumnaExcel<T>[], filas: T[]): string {
  const encabezado = renglon(1, columnas.map((c, i) => celdaTexto(i, 1, c.titulo, ESTILO.negritas)));
  const cuerpo = filas.map((fila, f) => renglon(f + 2, columnas.map((c, i) => celda(i, f + 2, c, c.valor(fila)))));
  const pie = columnas.some((c) => c.sumar) ? [renglonTotales(columnas, filas, filas.length + 2)] : [];
  return (
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
    '<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">' +
    `<cols>${columnas.map((c, i) => `<col min="${i + 1}" max="${i + 1}" width="${c.ancho ?? 14}" customWidth="1"/>`).join('')}</cols>` +
    `<sheetData>${[encabezado, ...cuerpo, ...pie].join('')}</sheetData>` +
    '</worksheet>'
  );
}

/** "Total" en la primera columna y la suma en cada columna marcada con `sumar`. */
function renglonTotales<T>(columnas: ColumnaExcel<T>[], filas: T[], numero: number): string {
  const celdas = columnas.map((c, i) => {
    if (c.sumar) {
      const suma = filas.reduce((total, fila) => total + Number(c.valor(fila)), 0);
      return celdaNumero(i, numero, suma, c.formato === 'moneda' ? ESTILO.monedaNegritas : ESTILO.negritas);
    }
    return i === 0 ? celdaTexto(i, numero, `Total (${filas.length})`, ESTILO.negritas) : '';
  });
  return renglon(numero, celdas);
}

function renglon(numero: number, celdas: string[]): string {
  return `<row r="${numero}">${celdas.join('')}</row>`;
}

function celda<T>(columna: number, fila: number, definicion: ColumnaExcel<T>, valor: string | number | Date): string {
  if (valor instanceof Date) return celdaNumero(columna, fila, serialExcel(valor), ESTILO.fecha);
  if (typeof valor === 'number') {
    return celdaNumero(columna, fila, valor, definicion.formato === 'moneda' ? ESTILO.moneda : ESTILO.normal);
  }
  return celdaTexto(columna, fila, valor, ESTILO.normal);
}

function celdaTexto(columna: number, fila: number, texto: string, estilo: number): string {
  return `<c r="${referencia(columna, fila)}" t="inlineStr" s="${estilo}"><is><t xml:space="preserve">${escaparXml(texto)}</t></is></c>`;
}

function celdaNumero(columna: number, fila: number, numero: number, estilo: number): string {
  return `<c r="${referencia(columna, fila)}" s="${estilo}"><v>${numero}</v></c>`;
}

/** Columna 0 y fila 1 → "A1"; pasa de Z a AA. */
function referencia(columna: number, fila: number): string {
  let letras = '';
  for (let n = columna + 1; n > 0; n = Math.floor((n - 1) / 26)) {
    letras = String.fromCharCode(65 + ((n - 1) % 26)) + letras;
  }
  return letras + fila;
}

/** Excel guarda las fechas como días desde el 30/12/1899; se toma el día local, sin la hora. */
function serialExcel(fecha: Date): number {
  return (Date.UTC(fecha.getFullYear(), fecha.getMonth(), fecha.getDate()) - EXCEL_DIA_CERO) / MS_POR_DIA;
}

function escaparXml(texto: string): string {
  return texto.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function libro(hoja: string): string {
  return (
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
    '<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">' +
    `<sheets><sheet name="${escaparXml(hoja.slice(0, 31))}" sheetId="1" r:id="rId1"/></sheets>` +
    '</workbook>'
  );
}

const TIPOS_CONTENIDO =
  '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
  '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">' +
  '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>' +
  '<Default Extension="xml" ContentType="application/xml"/>' +
  '<Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>' +
  '<Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>' +
  '<Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>' +
  '</Types>';

const RELACIONES =
  '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
  '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' +
  '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>' +
  '</Relationships>';

const RELACIONES_LIBRO =
  '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
  '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' +
  '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/>' +
  '<Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>' +
  '</Relationships>';

/** Estilos en el orden de ESTILO: normal, negritas, moneda, fecha, moneda en negritas. */
const ESTILOS =
  '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
  '<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">' +
  '<numFmts count="2"><numFmt numFmtId="164" formatCode="&quot;$&quot;#,##0.00"/><numFmt numFmtId="165" formatCode="dd/mm/yyyy"/></numFmts>' +
  '<fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><name val="Calibri"/></font></fonts>' +
  '<fills count="2"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill></fills>' +
  '<borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders>' +
  '<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>' +
  '<cellXfs count="5">' +
  '<xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>' +
  '<xf numFmtId="0" fontId="1" fillId="0" borderId="0" xfId="0" applyFont="1"/>' +
  '<xf numFmtId="164" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/>' +
  '<xf numFmtId="165" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/>' +
  '<xf numFmtId="164" fontId="1" fillId="0" borderId="0" xfId="0" applyNumberFormat="1" applyFont="1"/>' +
  '</cellXfs>' +
  '<cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles>' +
  '</styleSheet>';
