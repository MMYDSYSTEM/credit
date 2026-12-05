/**
 * Arma un archivo .zip sin compresión (método "stored"), suficiente para generar .xlsx sin librerías.
 * Genérico: no conoce el negocio.
 */

export interface ArchivoZip {
  nombre: string;
  contenido: string;
}

const FIRMA_LOCAL = 0x04034b50;
const FIRMA_CENTRAL = 0x02014b50;
const FIRMA_FIN = 0x06054b50;
const VERSION = 20;
const NOMBRES_UTF8 = 0x0800;
const FECHA_1980 = 0x21; // 01/01/1980, la fecha mínima del formato

interface Entrada {
  nombre: Uint8Array<ArrayBuffer>;
  datos: Uint8Array<ArrayBuffer>;
  crc: number;
  desplazamiento: number;
}

/** Codifica los archivos, calcula su posición y arma: encabezados locales, directorio central y cierre. */
export function crearZip(archivos: ArchivoZip[]): Blob {
  const entradas = ubicarEntradas(archivos.map(codificarArchivo));
  const locales = entradas.flatMap((e) => [encabezadoLocal(e), e.datos]);
  const centrales = entradas.map(entradaCentral);
  const inicioCentral = sumarLongitudes(locales);
  const fin = cierre(entradas.length, sumarLongitudes(centrales), inicioCentral);
  return new Blob([...locales, ...centrales, fin], { type: 'application/zip' });
}

function codificarArchivo(archivo: ArchivoZip): Omit<Entrada, 'desplazamiento'> {
  const codificador = new TextEncoder();
  const datos = codificador.encode(archivo.contenido);
  return { nombre: codificador.encode(archivo.nombre), datos, crc: crc32(datos) };
}

/** Posición de cada archivo dentro del zip: suma de lo que ocupan los anteriores. */
function ubicarEntradas(entradas: Omit<Entrada, 'desplazamiento'>[]): Entrada[] {
  let desplazamiento = 0;
  return entradas.map((entrada) => {
    const ubicada = { ...entrada, desplazamiento };
    desplazamiento += 30 + entrada.nombre.length + entrada.datos.length;
    return ubicada;
  });
}

function encabezadoLocal({ nombre, datos, crc }: Entrada): Uint8Array<ArrayBuffer> {
  const bytes = new Uint8Array(30 + nombre.length);
  const v = new DataView(bytes.buffer);
  v.setUint32(0, FIRMA_LOCAL, true);
  v.setUint16(4, VERSION, true);
  v.setUint16(6, NOMBRES_UTF8, true);
  v.setUint16(8, 0, true); // sin compresión
  v.setUint16(10, 0, true); // hora
  v.setUint16(12, FECHA_1980, true);
  v.setUint32(14, crc, true);
  v.setUint32(18, datos.length, true);
  v.setUint32(22, datos.length, true);
  v.setUint16(26, nombre.length, true);
  v.setUint16(28, 0, true);
  bytes.set(nombre, 30);
  return bytes;
}

function entradaCentral({ nombre, datos, crc, desplazamiento }: Entrada): Uint8Array<ArrayBuffer> {
  const bytes = new Uint8Array(46 + nombre.length);
  const v = new DataView(bytes.buffer);
  v.setUint32(0, FIRMA_CENTRAL, true);
  v.setUint16(4, VERSION, true);
  v.setUint16(6, VERSION, true);
  v.setUint16(8, NOMBRES_UTF8, true);
  v.setUint16(10, 0, true);
  v.setUint16(12, 0, true);
  v.setUint16(14, FECHA_1980, true);
  v.setUint32(16, crc, true);
  v.setUint32(20, datos.length, true);
  v.setUint32(24, datos.length, true);
  v.setUint16(28, nombre.length, true);
  // extra, comentario, disco y atributos quedan en 0
  v.setUint32(42, desplazamiento, true);
  bytes.set(nombre, 46);
  return bytes;
}

function cierre(cantidad: number, tamanoCentral: number, inicioCentral: number): Uint8Array<ArrayBuffer> {
  const bytes = new Uint8Array(22);
  const v = new DataView(bytes.buffer);
  v.setUint32(0, FIRMA_FIN, true);
  v.setUint16(8, cantidad, true);
  v.setUint16(10, cantidad, true);
  v.setUint32(12, tamanoCentral, true);
  v.setUint32(16, inicioCentral, true);
  return bytes;
}

function sumarLongitudes(partes: Uint8Array[]): number {
  return partes.reduce((total, parte) => total + parte.length, 0);
}

const TABLA_CRC = Array.from({ length: 256 }, (_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});

/** Suma de verificación que exige el formato zip. */
function crc32(datos: Uint8Array): number {
  let crc = 0xffffffff;
  for (const byte of datos) crc = TABLA_CRC[(crc ^ byte) & 0xff] ^ (crc >>> 8);
  return (crc ^ 0xffffffff) >>> 0;
}
