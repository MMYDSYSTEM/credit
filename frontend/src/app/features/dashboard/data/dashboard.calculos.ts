import {
  Agrupacion,
  Indicadores,
  Metrica,
  MetricaCobranza,
  Opcion,
  PagoDashboard,
  PrestamoDashboard,
  Punto,
  PuntoFecha,
  Segmento,
} from './dashboard.model';

/** Cálculos del dashboard como funciones puras: reciben los préstamos y devuelven lo que pinta cada gráfica. */

export const METRICAS: Opcion<Metrica>[] = [
  { valor: 'montoPrestado', etiqueta: 'Monto prestado' },
  { valor: 'prestamos', etiqueta: 'Número de préstamos' },
  { valor: 'cobrado', etiqueta: 'Monto cobrado' },
  { valor: 'porCobrar', etiqueta: 'Monto por cobrar' },
];

export const AGRUPACIONES: Opcion<Agrupacion>[] = [
  { valor: 'mes', etiqueta: 'Mes de entrega' },
  { valor: 'nivel', etiqueta: 'Nivel' },
  { valor: 'plazo', etiqueta: 'Plazo' },
  { valor: 'estatus', etiqueta: 'Estatus del préstamo' },
];

export const METRICAS_COBRANZA: Opcion<MetricaCobranza>[] = [
  { valor: 'monto', etiqueta: 'Monto a cobrar' },
  { valor: 'pagos', etiqueta: 'Número de pagos' },
];

const PAGADO = 'Pagado';
const POR_PAGAR = 'Por Pagar';
const MES = new Intl.DateTimeFormat('es-MX', { month: 'short', year: '2-digit' });

export function calcularIndicadores(prestamos: PrestamoDashboard[], clientes: number, hoy: Date): Indicadores {
  const activos = prestamos.filter((p) => p.estatus !== PAGADO);
  const pagosHoy = activos.flatMap((p) => p.pagos).filter((pago) => pago.estatus === POR_PAGAR && mismoDia(pago.fecha, hoy));
  return {
    clientes,
    prestamosActivos: activos.length,
    prestamosPagados: prestamos.length - activos.length,
    montoColocado: sumar(activos.map((p) => p.monto)),
    cobrado: sumar(prestamos.flatMap((p) => p.pagos).filter((pago) => pago.estatus === PAGADO).map((pago) => pago.pago)),
    porCobrar: sumar(activos.flatMap((p) => p.pagos).filter((pago) => pago.estatus !== PAGADO).map((pago) => pago.pago)),
    cobranzaHoy: sumar(pagosHoy.map((pago) => pago.pago)),
    pagosHoy: pagosHoy.length,
  };
}

/** Agrupa los préstamos y calcula la métrica de cada grupo; los meses quedan en orden cronológico. */
export function agrupar(prestamos: PrestamoDashboard[], metrica: Metrica, agrupacion: Agrupacion): Punto[] {
  const grupos = new Map<string, { orden: number; prestamos: PrestamoDashboard[] }>();
  for (const prestamo of prestamos) {
    const { clave, orden } = claveDeGrupo(prestamo, agrupacion);
    const grupo = grupos.get(clave) ?? { orden, prestamos: [] };
    grupo.prestamos.push(prestamo);
    grupos.set(clave, grupo);
  }
  return [...grupos.entries()]
    .sort(([a, ga], [b, gb]) => ga.orden - gb.orden || a.localeCompare(b))
    .map(([etiqueta, grupo]) => ({ etiqueta, valor: medir(grupo.prestamos, metrica) }));
}

/** Pagos sin cobrar de los préstamos activos para cada uno de los próximos días, desde hoy. */
export function cobranzaPorDia(prestamos: PrestamoDashboard[], hoy: Date, dias: number, metrica: MetricaCobranza): PuntoFecha[] {
  const pendientes = prestamos.filter((p) => p.estatus !== PAGADO).flatMap((p) => p.pagos).filter((p) => p.estatus !== PAGADO);
  return Array.from({ length: dias }, (_, i) => {
    const fecha = new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate() + i);
    const delDia = pendientes.filter((pago) => mismoDia(pago.fecha, fecha));
    return { fecha, valor: metrica === 'monto' ? sumar(delDia.map((p) => p.pago)) : delDia.length };
  });
}

/** Cuántos pagos de los préstamos activos hay en cada estatus. */
export function estadoDePagos(prestamos: PrestamoDashboard[]): Segmento[] {
  const pagos = prestamos.filter((p) => p.estatus !== PAGADO).flatMap((p) => p.pagos);
  const contar = (estatus: string) => pagos.filter((p) => p.estatus === estatus).length;
  return [
    { etiqueta: 'Pagados', valor: contar(PAGADO), color: 'var(--serie-1)' },
    { etiqueta: 'Por pagar', valor: contar(POR_PAGAR), color: 'var(--serie-2)' },
    { etiqueta: 'Pendientes', valor: pagos.length - contar(PAGADO) - contar(POR_PAGAR), color: 'var(--serie-3)' },
  ];
}

function claveDeGrupo(p: PrestamoDashboard, agrupacion: Agrupacion): { clave: string; orden: number } {
  const fecha = new Date(p.fechaCreacion);
  switch (agrupacion) {
    case 'mes':
      return { clave: MES.format(fecha).replace('.', ''), orden: fecha.getFullYear() * 12 + fecha.getMonth() };
    case 'nivel':
      return { clave: p.nivel, orden: 0 };
    case 'plazo':
      return { clave: `${p.plazoDias} días`, orden: p.plazoDias };
    case 'estatus':
      return { clave: p.estatus, orden: 0 };
  }
}

function medir(prestamos: PrestamoDashboard[], metrica: Metrica): number {
  const pagos = (filtro: (pago: PagoDashboard) => boolean) =>
    sumar(prestamos.flatMap((p) => p.pagos).filter(filtro).map((p) => p.pago));
  switch (metrica) {
    case 'montoPrestado':
      return sumar(prestamos.map((p) => p.monto));
    case 'prestamos':
      return prestamos.length;
    case 'cobrado':
      return pagos((p) => p.estatus === PAGADO);
    case 'porCobrar':
      return pagos((p) => p.estatus !== PAGADO);
  }
}

function sumar(valores: number[]): number {
  return valores.reduce((total, valor) => total + valor, 0);
}

function mismoDia(a: Date, b: Date): boolean {
  const x = new Date(a);
  return x.getFullYear() === b.getFullYear() && x.getMonth() === b.getMonth() && x.getDate() === b.getDate();
}
