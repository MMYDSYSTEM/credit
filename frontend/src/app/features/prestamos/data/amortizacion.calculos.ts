import { ESTATUS_PAGO, TIPOS_PRESTAMO } from './catalogos-prestamo';
import { Amortizacion, DiaFestivo, EstatusPago, Prestamo } from './prestamo.model';

/**
 * Cálculo de la tabla de amortización como funciones puras (sin Angular).
 * Lo usan la pieza tabla-amortizacion, para mostrarla mientras se captura, y el servicio de préstamos, al guardar.
 */

const DOMINGO = 0;
const TIPO_ANTICIPADO = 1;
const TIPO_RECORRIDO = 2;

/** Montos totales del préstamo. */
export interface Montos {
  capital: number;
  interes: number;
  pago: number;
}

/** Capital, interés y pago total según el monto y el porcentaje del plazo. */
export function calcularMontos(prestamo: Prestamo): Montos {
  const capital = prestamo.monto ?? 0;
  const interes = (capital * prestamo.plazoDiario.porcentaje) / 100;
  return { capital, interes, pago: capital + interes };
}

/** Solo llama, en orden, a los pasos que forman la tabla. */
export function generarTabla(prestamo: Prestamo, festivos: DiaFestivo[]): Amortizacion[] {
  const { tipoPrestamo, plazoDiario, fechaEntrega } = prestamo;
  if (!fechaEntrega || tipoPrestamo.id !== TIPOS_PRESTAMO[0].id) return [];

  let filas = crearFilas(fechaEntrega, plazoDiario.dias, calcularMontos(prestamo));
  filas = marcarDias(filas, festivos);
  filas = reglasParaInhabiles(filas, festivos);
  filas = reglasParaAnticipados(filas);
  filas = reglasParaRecorridos(filas, festivos);

  return filas;
}

/** Busca el estatus en el catálogo por su nombre. */
export function estatusPago(nombre: string): EstatusPago {
  return ESTATUS_PAGO.find((estatus) => estatus.nombre === nombre)!;
}

/** Pasa la fila a Pagado con la fecha del pago; estatus y fecha cambian juntos para que nunca se contradigan. */
export function establecerPagado(fila: Amortizacion, fechaPagada: Date): Amortizacion {
  return { ...fila, estatus: estatusPago('Pagado'), fechaPagada };
}

/** Agrega días si hacen falta, suma cada inhábil al siguiente día por cobrar y los deja en ceros. */
function reglasParaInhabiles(filas: Amortizacion[], festivos: DiaFestivo[]): Amortizacion[] {
  filas = agregarDiasCobro(filas, festivos);
  filas = diaSiguienteEstablecerCantidades(filas);
  filas = inhabilesEstablecerCantidades(filas);

  return filas;
}

/** Suma cada anticipado al día por cobrar anterior; si no hay, queda por pagar al crear el préstamo. */
function reglasParaAnticipados(filas: Amortizacion[]): Amortizacion[] {
  filas = diaAnteriorEstablecerCantidades(filas);
  filas = anticipadosEstablecerPorPagar(filas);
  filas = anticipadosEstablecerCantidades(filas);

  return filas;
}

/** Cada recorrido se cobra en un día válido nuevo, después del último día de la tabla; el recorrido queda en ceros como referencia. */
function reglasParaRecorridos(filas: Amortizacion[], festivos: DiaFestivo[]): Amortizacion[] {
  filas = agregarDiasRecorridos(filas, festivos);
  filas = recorridosEstablecerCantidades(filas);

  return filas;
}

/** Una fila por día desde el día siguiente a la entrega. Crea de más; las sobrantes se filtran al final. */
function crearFilas(fechaEntrega: Date, dias: number, montos: Montos): Amortizacion[] {
  return Array.from({ length: dias }, (_, i) => ({
    numero: i + 1,
    fecha: new Date(fechaEntrega.getFullYear(), fechaEntrega.getMonth(), fechaEntrega.getDate() + i + 1),
    pago: montos.pago / dias,
    capital: montos.capital / dias,
    interes: montos.interes / dias,
    extra: 0,
    estatus: estatusPago('Pendiente'),
    fechaPagada: undefined,
    porCobrar: true,
    inhabil: false,
    inhabilSumado: false,
    anticipado: false,
    anticipadoSumado: false,
    recorrido: false,
    agregado: false,
    referencia: false,
    npPadre: undefined,
  }));
}

/** Marca cada día en orden de prioridad: inhábil, recorrido y anticipado. */
function marcarDias(filas: Amortizacion[], festivos: DiaFestivo[]): Amortizacion[] {
  return marcarAnticipados(marcarRecorridos(marcarInhabiles(filas), festivos), festivos);
}

/** Marca los días inhábiles, que no se cobran. */
function marcarInhabiles(filas: Amortizacion[]): Amortizacion[] {
  return filas.map((fila) => {
    const inhabil = esInhabil(fila.fecha);
    return { ...fila, inhabil, porCobrar: !inhabil };
  });
}

/** Marca los festivos que se cobran después; un día inhábil no se marca como festivo, porque el inhábil predomina. */
function marcarRecorridos(filas: Amortizacion[], festivos: DiaFestivo[]): Amortizacion[] {
  return filas.map((fila) => {
    const recorrido = fila.porCobrar && esFestivo(fila.fecha, TIPO_RECORRIDO, festivos);
    return { ...fila, recorrido, porCobrar: fila.porCobrar && !recorrido };
  });
}

/** Marca los festivos que se cobran antes; un día inhábil o recorrido no se marca como anticipado. */
function marcarAnticipados(filas: Amortizacion[], festivos: DiaFestivo[]): Amortizacion[] {
  return filas.map((fila) => {
    const anticipado = fila.porCobrar && esFestivo(fila.fecha, TIPO_ANTICIPADO, festivos);
    return { ...fila, anticipado, porCobrar: fila.porCobrar && !anticipado };
  });
}

/** Agrega días al final si la tabla termina con inhábiles sin un día donde cobrarse; los que solo se saltan quedan como referencia. */
function agregarDiasCobro(filas: Amortizacion[], festivos: DiaFestivo[]): Amortizacion[] {
  return terminaSinCobro(filas) ? [...filas, ...crearDiasAgregados(filas[filas.length - 1], festivos)] : filas;
}

/** Hay inhábiles después del último día por cobrar. */
function terminaSinCobro(filas: Amortizacion[]): boolean {
  const ultimoCobro = filas.map((fila) => fila.porCobrar).lastIndexOf(true);
  return filas.slice(ultimoCobro + 1).some((fila) => fila.inhabil);
}

/**
 * Agrega días consecutivos hasta llegar a uno válido para cobrar: ni inhábil, ni anticipado, ni recorrido.
 * Los que solo se saltan quedan en ceros como referencia.
 */
function crearDiasAgregados(ultima: Amortizacion, festivos: DiaFestivo[]): Amortizacion[] {
  const dia = marcarDiaCobro(crearDiaAgregado(ultima), festivos);
  return dia.porCobrar ? [dia] : [enCerosComoReferencia(dia), ...crearDiasAgregados(dia, festivos)];
}

/** Día siguiente al último registro; empieza en ceros porque no es un día del plazo. */
function crearDiaAgregado(ultima: Amortizacion): Amortizacion {
  return {
    numero: ultima.numero + 1,
    fecha: new Date(ultima.fecha.getFullYear(), ultima.fecha.getMonth(), ultima.fecha.getDate() + 1),
    pago: 0,
    capital: 0,
    interes: 0,
    extra: 0,
    estatus: estatusPago('Pendiente'),
    fechaPagada: undefined,
    porCobrar: true,
    inhabil: false,
    inhabilSumado: false,
    anticipado: false,
    anticipadoSumado: false,
    recorrido: false,
    agregado: true,
    referencia: false,
    npPadre: undefined,
  };
}

function inhabilesEstablecerCantidades(filas: Amortizacion[]): Amortizacion[] {
  return filas.map((fila) => (fila.inhabil ? enCerosComoReferencia(fila) : fila));
}

function recorridosEstablecerCantidades(filas: Amortizacion[]): Amortizacion[] {
  return filas.map((fila) => (fila.recorrido ? enCerosComoReferencia(fila) : fila));
}

/**
 * Suma cada anticipado al día por cobrar más cercano hacia atrás y lo marca como sumado.
 * Suma y marca en el mismo recorrido para que la marca nunca contradiga la suma.
 */
function diaAnteriorEstablecerCantidades(filas: Amortizacion[]): Amortizacion[] {
  const resultado = [...filas];

  for (let i = 0; i < resultado.length; i++) {
    if (!resultado[i].anticipado) continue; // solo los anticipados se mueven

    const anterior = indiceAnteriorPorCobrar(resultado, i);
    if (anterior < 0) continue; // sin día anterior: se cobra al crear el préstamo

    resultado[anterior] = sumarPagos(resultado[anterior], [resultado[i]]);
    resultado[i] = { ...resultado[i], anticipadoSumado: true, npPadre: resultado[anterior].numero };
  }

  return resultado;
}

/** Índice del último día por cobrar antes del indicado; -1 si no hay. */
function indiceAnteriorPorCobrar(filas: Amortizacion[], indice: number): number {
  return filas.slice(0, indice).map((fila) => fila.porCobrar).lastIndexOf(true);
}

/** Un anticipado sin día anterior se cobra al crear el préstamo: queda por pagar. */
function anticipadosEstablecerPorPagar(filas: Amortizacion[]): Amortizacion[] {
  return filas.map((fila) =>
    fila.anticipado && !fila.anticipadoSumado ? { ...fila, estatus: estatusPago('Por Pagar') } : fila,
  );
}

/** Solo los anticipados que se sumaron a otro día quedan en ceros como referencia. */
function anticipadosEstablecerCantidades(filas: Amortizacion[]): Amortizacion[] {
  return filas.map((fila) => (fila.anticipadoSumado ? enCerosComoReferencia(fila) : fila));
}

/** Recorre la tabla y, por cada recorrido, agrega al final un día válido que cobra su pago. */
function agregarDiasRecorridos(filas: Amortizacion[], festivos: DiaFestivo[]): Amortizacion[] {
  let resultado = filas;

  for (const fila of filas) {
    if (!fila.recorrido) continue; // solo los recorridos agregan días

    resultado = agregarDiaRecorrido(resultado, fila, festivos);
  }

  return resultado;
}

/** Agrega al final de la lista, tenga o no días agregados, los días necesarios hasta uno válido; ese día cobra el pago del recorrido. */
function agregarDiaRecorrido(filas: Amortizacion[], recorrido: Amortizacion, festivos: DiaFestivo[]): Amortizacion[] {
  const dias = crearDiasAgregados(filas[filas.length - 1], festivos);
  const cobro = sumarPagos(dias[dias.length - 1], [recorrido]);
  return [...asignarNpPadre(filas, recorrido.numero, cobro.numero), ...dias.slice(0, -1), cobro];
}

/** Indica en la fila con el número dado qué fila cobra su monto. */
function asignarNpPadre(filas: Amortizacion[], numero: number, npPadre: number): Amortizacion[] {
  return filas.map((fila) => (fila.numero === numero ? { ...fila, npPadre } : fila));
}

/** Un día agregado solo marca si es día de cobro; sin marcas de festivo, para que ninguna regla lo tome. */
function marcarDiaCobro(dia: Amortizacion, festivos: DiaFestivo[]): Amortizacion {
  return { ...dia, porCobrar: esDiaCobro(dia.fecha, festivos) };
}

/** No es inhábil ni festivo de ningún tipo. */
function esDiaCobro(fecha: Date, festivos: DiaFestivo[]): boolean {
  return !esInhabil(fecha) && !esFestivo(fecha, TIPO_ANTICIPADO, festivos) && !esFestivo(fecha, TIPO_RECORRIDO, festivos);
}

/**
 * Suma los inhábiles pendientes al siguiente día por cobrar y los marca como sumados.
 * Suma y marca en el mismo recorrido para que la marca nunca contradiga la suma.
 */
function diaSiguienteEstablecerCantidades(filas: Amortizacion[]): Amortizacion[] {
  const resultado = [...filas];
  let pendientes: number[] = []; // índices de inhábiles aún sin sumar

  for (let i = 0; i < resultado.length; i++) {
    const fila = resultado[i];

    if (fila.inhabil) {
      pendientes.push(i);
    } else if (fila.porCobrar) {
      resultado[i] = sumarPagos(fila, pendientes.map((p) => resultado[p]));
      pendientes.forEach((p) => (resultado[p] = { ...resultado[p], inhabilSumado: true, npPadre: fila.numero }));
      pendientes = [];
    }
  }

  return resultado;
}

/** Agrega a la fila las cantidades de los pagos indicados. */
function sumarPagos(fila: Amortizacion, pagos: Amortizacion[]): Amortizacion {
  return pagos.reduce(
    (total, pago) => ({
      ...total,
      pago: (total.pago ?? 0) + (pago.pago ?? 0),
      capital: (total.capital ?? 0) + (pago.capital ?? 0),
      interes: (total.interes ?? 0) + (pago.interes ?? 0),
      extra: (total.extra ?? 0) + (pago.extra ?? 0),
    }),
    fila,
  );
}

/** Su pago ya se movió a otro día: queda en ceros y solo como referencia. */
function enCerosComoReferencia(fila: Amortizacion): Amortizacion {
  return { ...fila, pago: 0, capital: 0, interes: 0, extra: 0, referencia: true };
}

function esInhabil(fecha: Date): boolean {
  return fecha.getDay() === DOMINGO;
}

/** Busca la fecha en el catálogo, solo entre los festivos del tipo indicado. */
function esFestivo(fecha: Date, tipoId: number, festivos: DiaFestivo[]): boolean {
  return festivos.some((festivo) => festivo.tipoDiaFestivo.id === tipoId && coincide(festivo, fecha));
}

/** Un festivo anual vale solo en su año; los demás se repiten cada año. */
function coincide(festivo: DiaFestivo, fecha: Date): boolean {
  return (
    festivo.dia === fecha.getDate() &&
    festivo.mes === fecha.getMonth() + 1 && // getMonth() cuenta desde 0
    (!festivo.esAnual || festivo.anio === fecha.getFullYear())
  );
}
