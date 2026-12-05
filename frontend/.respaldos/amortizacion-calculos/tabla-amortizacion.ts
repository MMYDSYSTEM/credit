import { Component, computed, input } from '@angular/core';
import { TableModule } from 'primeng/table';
import { Mensaje } from '../../../../../shared/ui/mensaje/mensaje';
import { TIPOS_PRESTAMO, DIAS_FESTIVOS, ESTATUS_PAGO } from '../../../data/catalogos-prestamo';
import { formatoDia, formatoFecha, formatoMoneda } from '../../../data/formatos';
import { Amortizacion, DiaFestivo, EstatusPago, Prestamo } from '../../../data/prestamo.model';

const DOMINGO = 0;
const VIERNES = 6;
const TIPO_ANTICIPADO = 1;
const TIPO_RECORRIDO = 2;

@Component({
  selector: 'app-tabla-amortizacion',
  imports: [TableModule, Mensaje],
  templateUrl: './tabla-amortizacion.html',
})
export class TablaAmortizacion {
  readonly prestamo = input.required<Prestamo>();

  protected readonly diasFestivos = DIAS_FESTIVOS;

  protected readonly capitalTotal = computed(() => this.prestamo().monto ?? 0);
  protected readonly interesTotal = computed(() => (this.capitalTotal() * this.prestamo().plazoDiario.porcentaje) / 100,);
  protected readonly pagoTotal = computed(() => this.capitalTotal() + this.interesTotal());

  protected readonly formatoFecha = formatoFecha;
  protected readonly formatoDia = formatoDia;
  protected readonly amortizaciones = computed(() => this.generarTabla(this.prestamo()));

  protected readonly totales = computed(() => {
    const suma = (campo: 'pago' | 'capital' | 'interes' | 'extra') =>
      this.amortizaciones().reduce((total, a) => total + (a[campo] ?? 0), 0);
    return { pago: suma('pago'), capital: suma('capital'), interes: suma('interes'), extra: suma('extra') };
  });

  protected readonly totalesDias = computed(() => this.calcularTotalInhabilesFestivos());

  /** Anticipados sin día anterior: se cobran al crear el préstamo. */
  protected readonly pagosPorPagar = computed(() =>
    this.amortizaciones().filter((fila) => fila.estatus.id === this.estatusPago('Por pagar').id),
  );

  /** Aviso del pago inicial, con la fecha de cada pago que se cobra al crear el préstamo. */
  protected readonly textoPagoInicial = computed(() => {
    const fechas = this.pagosPorPagar().map((fila) => formatoFecha.format(fila.fecha)).join(', ');
    return (
      'Se requiere un pago inicial para que el préstamo quede en estatus Otorgado. ' +
      'Después de crear el préstamo, realiza el cobro del pago anticipado del ' + fechas + '.'
    );
  });

  /**
   * Título que reemplaza los montos de un día que no cobra: un día agregado que solo se saltó es Omitido;
   * un anticipado sin día anterior no lleva título porque sí cobra, al crear el préstamo.
   */
  protected titulo(fila: Amortizacion): string {
    if (fila.agregado && !fila.porCobrar) return 'Omitido';
    if (fila.anticipado && !fila.anticipadoSumado) return '';
    if (fila.inhabil) return 'Inhábil';
    if (fila.anticipado) return 'Anticipado';
    if (fila.recorrido) return 'Recorrido';
    return '';
  }

  protected moneda(valor: number | null): string {
    return valor === null ? '' : formatoMoneda.format(valor);
  }

  /** Solo llama, en orden, a los pasos que forman la tabla. */
  private generarTabla({ tipoPrestamo, plazoDiario, fechaEntrega }: Prestamo): Amortizacion[] {
    if (!fechaEntrega || tipoPrestamo.id !== TIPOS_PRESTAMO[0].id) return [];

    let filas = this.crearFilas(fechaEntrega, plazoDiario.dias);
    filas = this.marcarDias(filas);
    filas = this.reglasParaInhabiles(filas);
    filas = this.reglasParaAnticipados(filas);
    filas = this.reglasParaRecorridos(filas);

    return filas;
  }

  /** Agrega días si hacen falta, suma cada inhábil al siguiente día por cobrar y los deja en ceros. */
  private reglasParaInhabiles(filas: Amortizacion[]): Amortizacion[] {
    filas = this.agregarDiasCobro(filas);
    filas = this.diaSiguienteEstablecerCantidades(filas);
    filas = this.inhabilesEstablecerCantidades(filas);

    return filas;
  }

  /** Suma cada anticipado al día por cobrar anterior; si no hay, queda por pagar al crear el préstamo. */
  private reglasParaAnticipados(filas: Amortizacion[]): Amortizacion[] {
    filas = this.diaAnteriorEstablecerCantidades(filas);
    filas = this.anticipadosEstablecerPorPagar(filas);
    filas = this.anticipadosEstablecerCantidades(filas);

    return filas;
  }

  /** Cada recorrido se cobra en un día válido nuevo, después del último día de la tabla; el recorrido queda en ceros como referencia. */
  private reglasParaRecorridos(filas: Amortizacion[]): Amortizacion[] {
    filas = this.agregarDiasRecorridos(filas);
    filas = this.recorridosEstablecerCantidades(filas);

    return filas;
  }

  /** Una fila por día desde el día siguiente a la entrega. Crea de más; las sobrantes se filtran al final. */
  private crearFilas(fechaEntrega: Date, dias: number): Amortizacion[] {
    return Array.from({ length: dias }, (_, i) => ({
      numero: i + 1,
      fecha: new Date(fechaEntrega.getFullYear(), fechaEntrega.getMonth(), fechaEntrega.getDate() + i + 1),
      pago: this.pagoTotal() / dias,
      capital: this.capitalTotal() / dias,
      interes: this.interesTotal() / dias,
      extra: 0,
      estatus: this.estatusPago('Pendiente'),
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
  private marcarDias(filas: Amortizacion[]): Amortizacion[] {
    return this.marcarAnticipados(this.marcarRecorridos(this.marcarInhabiles(filas)));
  }

  /** Lee las amortizaciones y cuenta los días marcados como inhábiles, anticipados y recorridos. */
  private calcularTotalInhabilesFestivos(): { totalInhabiles: number; totalAnticipados: number; totalRecorridos: number } {
    const filas = this.amortizaciones();
    return {
      totalInhabiles: filas.filter((fila) => fila.inhabil).length,
      totalAnticipados: filas.filter((fila) => fila.anticipado).length,
      totalRecorridos: filas.filter((fila) => fila.recorrido).length,
    };
  }

  /** Marca los días inhábiles, que no se cobran. */
  private marcarInhabiles(filas: Amortizacion[]): Amortizacion[] {
    return filas.map((fila) => {
      const inhabil = this.esInhabil(fila.fecha);
      return { ...fila, inhabil, porCobrar: !inhabil };
    });
  }

  /** Marca los festivos que se cobran después; un día inhábil no se marca como festivo, porque el inhábil predomina. */
  private marcarRecorridos(filas: Amortizacion[]): Amortizacion[] {
    return filas.map((fila) => {
      const recorrido = fila.porCobrar && this.esFestivo(fila.fecha, TIPO_RECORRIDO);
      return { ...fila, recorrido, porCobrar: fila.porCobrar && !recorrido };
    });
  }

  /** Marca los festivos que se cobran antes; un día inhábil o recorrido no se marca como anticipado. */
  private marcarAnticipados(filas: Amortizacion[]): Amortizacion[] {
    return filas.map((fila) => {
      const anticipado = fila.porCobrar && this.esFestivo(fila.fecha, TIPO_ANTICIPADO);
      return { ...fila, anticipado, porCobrar: fila.porCobrar && !anticipado };
    });
  }

  /** Agrega días al final si la tabla termina con inhábiles sin un día donde cobrarse; los que solo se saltan quedan como referencia. */
  private agregarDiasCobro(filas: Amortizacion[]): Amortizacion[] {
    return this.terminaSinCobro(filas) ? [...filas, ...this.crearDiasAgregados(filas[filas.length - 1])] : filas;
  }

  /** Hay inhábiles después del último día por cobrar. */
  private terminaSinCobro(filas: Amortizacion[]): boolean {
    const ultimoCobro = filas.map((fila) => fila.porCobrar).lastIndexOf(true);
    return filas.slice(ultimoCobro + 1).some((fila) => fila.inhabil);
  }

  /**
   * Agrega días consecutivos hasta llegar a uno válido para cobrar: ni inhábil, ni anticipado, ni recorrido.
   * Los que solo se saltan quedan en ceros como referencia.
   */
  private crearDiasAgregados(ultima: Amortizacion): Amortizacion[] {
    const dia = this.marcarDiaCobro(this.crearDiaAgregado(ultima));
    return dia.porCobrar ? [dia] : [this.enCerosComoReferencia(dia), ...this.crearDiasAgregados(dia)];
  }

  /** Día siguiente al último registro; empieza en ceros porque no es un día del plazo. */
  private crearDiaAgregado(ultima: Amortizacion): Amortizacion {
    return {
      numero: ultima.numero + 1,
      fecha: new Date(ultima.fecha.getFullYear(), ultima.fecha.getMonth(), ultima.fecha.getDate() + 1),
      pago: 0,
      capital: 0,
      interes: 0,
      extra: 0,
      estatus: this.estatusPago('Pendiente'),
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

  private inhabilesEstablecerCantidades(filas: Amortizacion[]): Amortizacion[] {
    return filas.map((fila) => (fila.inhabil ? this.enCerosComoReferencia(fila) : fila));
  }

  private recorridosEstablecerCantidades(filas: Amortizacion[]): Amortizacion[] {
    return filas.map((fila) => (fila.recorrido ? this.enCerosComoReferencia(fila) : fila));
  }

  /**
   * Suma cada anticipado al día por cobrar más cercano hacia atrás y lo marca como sumado.
   * Suma y marca en el mismo recorrido para que la marca nunca contradiga la suma.
   */
  private diaAnteriorEstablecerCantidades(filas: Amortizacion[]): Amortizacion[] {
    const resultado = [...filas];

    for (let i = 0; i < resultado.length; i++) {
      if (!resultado[i].anticipado) continue; // solo los anticipados se mueven

      const anterior = this.indiceAnteriorPorCobrar(resultado, i);
      if (anterior < 0) continue; // sin día anterior: se cobra al crear el préstamo

      resultado[anterior] = this.sumarPagos(resultado[anterior], [resultado[i]]);
      resultado[i] = { ...resultado[i], anticipadoSumado: true, npPadre: resultado[anterior].numero };
    }

    return resultado;
  }

  /** Índice del último día por cobrar antes del indicado; -1 si no hay. */
  private indiceAnteriorPorCobrar(filas: Amortizacion[], indice: number): number {
    return filas.slice(0, indice).map((fila) => fila.porCobrar).lastIndexOf(true);
  }

  /** Un anticipado sin día anterior se cobra al crear el préstamo: queda por pagar. */
  private anticipadosEstablecerPorPagar(filas: Amortizacion[]): Amortizacion[] {
    return filas.map((fila) =>
      fila.anticipado && !fila.anticipadoSumado ? { ...fila, estatus: this.estatusPago('Por pagar') } : fila,
    );
  }

  /** Solo los anticipados que se sumaron a otro día quedan en ceros como referencia. */
  private anticipadosEstablecerCantidades(filas: Amortizacion[]): Amortizacion[] {
    return filas.map((fila) => (fila.anticipadoSumado ? this.enCerosComoReferencia(fila) : fila));
  }

  /** Recorre la tabla y, por cada recorrido, agrega al final un día válido que cobra su pago. */
  private agregarDiasRecorridos(filas: Amortizacion[]): Amortizacion[] {
    let resultado = filas;

    for (const fila of filas) {
      if (!fila.recorrido) continue; // solo los recorridos agregan días

      resultado = this.agregarDiaRecorrido(resultado, fila);
    }

    return resultado;
  }

  /** Agrega al final de la lista, tenga o no días agregados, los días necesarios hasta uno válido; ese día cobra el pago del recorrido. */
  private agregarDiaRecorrido(filas: Amortizacion[], recorrido: Amortizacion): Amortizacion[] {
    const dias = this.crearDiasAgregados(filas[filas.length - 1]);
    const cobro = this.sumarPagos(dias[dias.length - 1], [recorrido]);
    return [...this.asignarNpPadre(filas, recorrido.numero, cobro.numero), ...dias.slice(0, -1), cobro];
  }

  /** Indica en la fila con el número dado qué fila cobra su monto. */
  private asignarNpPadre(filas: Amortizacion[], numero: number, npPadre: number): Amortizacion[] {
    return filas.map((fila) => (fila.numero === numero ? { ...fila, npPadre } : fila));
  }

  /** Un día agregado solo marca si es día de cobro; sin marcas de festivo, para que ninguna regla lo tome. */
  private marcarDiaCobro(dia: Amortizacion): Amortizacion {
    return { ...dia, porCobrar: this.esDiaCobro(dia.fecha) };
  }

  /** No es inhábil ni festivo de ningún tipo. */
  private esDiaCobro(fecha: Date): boolean {
    return !this.esInhabil(fecha) && !this.esFestivo(fecha, TIPO_ANTICIPADO) && !this.esFestivo(fecha, TIPO_RECORRIDO);
  }

  /** Pasa la fila a Pagado con la fecha del pago; estatus y fecha cambian juntos para que nunca se contradigan. */
  private establecerPagado(fila: Amortizacion, fechaPagada: Date): Amortizacion {
    return { ...fila, estatus: this.estatusPago('Pagado'), fechaPagada };
  }

  /** Busca el estatus en el catálogo por su nombre. */
  private estatusPago(nombre: string): EstatusPago {
    return ESTATUS_PAGO.find((estatus) => estatus.nombre === nombre)!;
  }

  /**
   * Suma los inhábiles pendientes al siguiente día por cobrar y los marca como sumados.
   * Suma y marca en el mismo recorrido para que la marca nunca contradiga la suma.
   */
  private diaSiguienteEstablecerCantidades(filas: Amortizacion[]): Amortizacion[] {
    const resultado = [...filas];
    let pendientes: number[] = []; // índices de inhábiles aún sin sumar

    for (let i = 0; i < resultado.length; i++) {
      const fila = resultado[i];

      if (fila.inhabil) {
        pendientes.push(i);
      } else if (fila.porCobrar) {
        resultado[i] = this.sumarPagos(fila, pendientes.map((p) => resultado[p]));
        pendientes.forEach((p) => (resultado[p] = { ...resultado[p], inhabilSumado: true, npPadre: fila.numero }));
        pendientes = [];
      }
    }

    return resultado;
  }

  /** Agrega a la fila las cantidades de los pagos indicados. */
  private sumarPagos(fila: Amortizacion, pagos: Amortizacion[]): Amortizacion {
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
  private enCerosComoReferencia(fila: Amortizacion): Amortizacion {
    return { ...fila, pago: 0, capital: 0, interes: 0, extra: 0, referencia: true };
  }

  private esInhabil(fecha: Date): boolean {
    return fecha.getDay() === DOMINGO;
  }

  /** Busca la fecha en el catálogo, solo entre los festivos del tipo indicado. */
  private esFestivo(fecha: Date, tipoId: number): boolean {
    return this.diasFestivos.some((festivo) => festivo.tipoDiaFestivo.id === tipoId && this.coincide(festivo, fecha));
  }

  /** Un festivo anual vale solo en su año; los demás se repiten cada año. */
  private coincide(festivo: DiaFestivo, fecha: Date): boolean {
    return (
      festivo.dia === fecha.getDate() &&
      festivo.mes === fecha.getMonth() + 1 && // getMonth() cuenta desde 0
      (!festivo.esAnual || festivo.anio === fecha.getFullYear())
    );
  }


}
