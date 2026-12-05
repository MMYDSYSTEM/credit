/** Descarga en el navegador un archivo generado en memoria. Genérico: no conoce el negocio. */
export function descargarArchivo(contenido: Blob, nombre: string): void {
  const url = URL.createObjectURL(contenido);
  const enlace = document.createElement('a');
  enlace.href = url;
  enlace.download = nombre;
  enlace.click();
  setTimeout(() => URL.revokeObjectURL(url)); // se libera después de que el navegador tomó el archivo
}
