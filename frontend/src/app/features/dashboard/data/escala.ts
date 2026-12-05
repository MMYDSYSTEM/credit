import { Formato } from './dashboard.model';

/** Utilidades de escala y formato para las gráficas del dashboard. */

const MONEDA = new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN', maximumFractionDigits: 0 });
const MONEDA_CORTA = new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN', notation: 'compact', maximumFractionDigits: 1 });
const NUMERO = new Intl.NumberFormat('es-MX', { maximumFractionDigits: 0 });

/** Valor completo, para tooltips y tablas. */
export function formatear(valor: number, formato: Formato): string {
  return formato === 'moneda' ? MONEDA.format(valor) : NUMERO.format(valor);
}

/** Valor corto, para los ejes: $12.5 mil. */
export function formatearCorto(valor: number, formato: Formato): string {
  return formato === 'moneda' ? MONEDA_CORTA.format(valor) : NUMERO.format(valor);
}

/** Marcas "redondas" del eje Y, de 0 a un tope que cubre el máximo (1, 2, 2.5 o 5 por potencia de 10). */
export function marcasEje(maximo: number, cantidad = 4): number[] {
  if (maximo <= 0) return [0, 1];
  const paso = pasoRedondo(maximo / cantidad);
  const tope = Math.ceil(maximo / paso) * paso;
  return Array.from({ length: Math.round(tope / paso) + 1 }, (_, i) => i * paso);
}

function pasoRedondo(crudo: number): number {
  const potencia = 10 ** Math.floor(Math.log10(crudo));
  const fraccion = crudo / potencia;
  const redondo = fraccion <= 1 ? 1 : fraccion <= 2 ? 2 : fraccion <= 2.5 ? 2.5 : fraccion <= 5 ? 5 : 10;
  return redondo * potencia;
}

/** Barra con extremo de datos redondeado (4px) y base cuadrada sobre la línea base. */
export function rutaBarra(x: number, base: number, ancho: number, alto: number, radio = 4): string {
  if (alto <= 0) return '';
  const r = Math.min(radio, ancho / 2, alto);
  const arriba = base - alto;
  return (
    `M${x},${base} V${arriba + r} Q${x},${arriba} ${x + r},${arriba} ` +
    `H${x + ancho - r} Q${x + ancho},${arriba} ${x + ancho},${arriba + r} V${base} Z`
  );
}
