import { Service, inject } from '@angular/core';
import { Observable, of } from 'rxjs';
import { AlmacenMemoria } from '../../../shared/data/almacen-memoria';
import { FestivoReporte, FilaCobranza, FiltroFestivo, FiltroReporte, PagoMovido } from './reporte.model';
// Excepción a la regla 4.2.3 (ver README): el catálogo de días festivos vive en préstamos.
import { DIAS_FESTIVOS } from '../../prestamos/data/catalogos-prestamo';

const TIPO_ANTICIPADO = 1;
const TIPO_RECORRIDO = 2;
const DIA_MES = new Intl.DateTimeFormat('es-MX', { day: '2-digit', month: '2-digit' });

/* Campos que se leen de lo guardado en memoria; se borran al conectar la API. */
interface AmortizacionEnMemoria {
  numero: number;
  fecha: Date;
  pago: number | null;
  estatus: { nombre: string };
  anticipado: boolean;
  recorrido: boolean;
  npPadre: number | undefined;
}

interface PrestamoEnMemoria {
  id: number;
  clienteId: number;
  fechaCreacion: Date;
  estatus: { nombre: string };
  prestamo: { monto: number | null; plazoDiario: { dias: number; porcentaje: number } };
  amortizaciones: AmortizacionEnMemoria[];
}

interface ClienteEnMemoria {
  id: number;
  nombre: string;
  apellidoPaterno: string;
  apellidoMaterno: string;
}

/** Una fila de amortización junto con su préstamo y los datos del cliente. */
interface FilaConPrestamo {
  prestamo: PrestamoEnMemoria;
  cliente: string;
  fila: AmortizacionEnMemoria;
}

/** Reportes EN MEMORIA mientras no exista la API; cada método indica su reemplazo. */
@Service()
export class ReportesService {
  private readonly almacen = inject(AlmacenMemoria);

  /**
   * Reemplazo: GET /api/reportes/cobranza?busqueda
   * Pagos de préstamos activos con fecha de hoy y estatus Por Pagar: los que se cobran en el día.
   */
  listaCobranza(filtro: FiltroReporte): Observable<FilaCobranza[]> {
    const filas = this.soloPrestamosActivos(this.delCliente(this.filasDePrestamos(), filtro));
    return of(filas.filter((f) => this.seCobraHoy(f)).map((f) => this.aFilaCobranza(f)));
  }

  /**
   * Reemplazo: GET /api/dias-festivos?tipo=anticipado. Ordenados por mes y día, de enero a diciembre.
   * Los que se repiten cada año se toman en el año actual: el reporte siempre calcula sobre ese año.
   */
  festivosAnticipados(hoy = new Date()): Observable<FestivoReporte[]> {
    return of(this.festivosDelTipo(TIPO_ANTICIPADO).map((f) => this.enAnioActual(f, hoy)));
  }

  /** Reemplazo: GET /api/dias-festivos?tipo=recorrido. Ordenados por mes y día, de enero a diciembre. */
  festivosRecorridos(): Observable<FestivoReporte[]> {
    return of(this.festivosDelTipo(TIPO_RECORRIDO));
  }

  /**
   * Reemplazo: GET /api/reportes/anticipados?dia&mes&anio&busqueda
   * Pagos de todos los préstamos que caen en el festivo anticipado elegido.
   */
  pagosAnticipados(filtro: FiltroFestivo): Observable<PagoMovido[]> {
    const filas = this.delCliente(this.filasDePrestamos(), filtro).filter((f) => f.fila.anticipado);
    return of(filas.filter((f) => this.caeEnFestivo(f, filtro.festivo)).map((f) => this.aPagoMovido(f)));
  }

  /**
   * Reemplazo: GET /api/reportes/recorridos?dia&mes&anio&busqueda
   * Pagos de todos los préstamos que caen en el festivo recorrido elegido.
   */
  pagosRecorridos(filtro: FiltroFestivo): Observable<PagoMovido[]> {
    const filas = this.delCliente(this.filasDePrestamos(), filtro).filter((f) => f.fila.recorrido);
    return of(filas.filter((f) => this.caeEnFestivo(f, filtro.festivo)).map((f) => this.aPagoMovido(f)));
  }

  /** Festivos del tipo indicado, sin repetir la misma fecha, de enero a diciembre. */
  private festivosDelTipo(tipoId: number): FestivoReporte[] {
    const festivos = DIAS_FESTIVOS.filter((f) => f.tipoDiaFestivo.id === tipoId).map((f) => this.aFestivoReporte(f));
    return this.sinRepetir(festivos).sort((a, b) => a.mes - b.mes || a.dia - b.dia || a.anio - b.anio);
  }

  private aFestivoReporte(f: (typeof DIAS_FESTIVOS)[number]): FestivoReporte {
    const etiqueta = this.etiquetaFestivo(f.dia, f.mes, f.anio, f.esAnual, f.descripcion);
    return { dia: f.dia, mes: f.mes, anio: f.anio, esAnual: f.esAnual, descripcion: f.descripcion, etiqueta };
  }

  /** "31/12/2026 · Fin de año" si vale en un solo año; "25/12 · Navidad" si se repite cada año. */
  private etiquetaFestivo(dia: number, mes: number, anio: number, unSoloAnio: boolean, descripcion: string): string {
    const fecha = DIA_MES.format(new Date(anio, mes - 1, dia));
    return `${unSoloAnio ? `${fecha}/${anio}` : fecha} · ${descripcion}`;
  }

  /** Fija en el año actual un festivo que se repite cada año; uno de un solo año queda igual. */
  private enAnioActual(festivo: FestivoReporte, hoy: Date): FestivoReporte {
    if (festivo.esAnual) return festivo;
    const anio = hoy.getFullYear();
    return { ...festivo, anio, esAnual: true, etiqueta: this.etiquetaFestivo(festivo.dia, festivo.mes, anio, true, festivo.descripcion) };
  }

  private sinRepetir(festivos: FestivoReporte[]): FestivoReporte[] {
    return festivos.filter((f, i) => festivos.findIndex((otro) => otro.etiqueta === f.etiqueta) === i);
  }

  /** Misma regla que la tabla de amortización: con esAnual vale solo en su año; sin él, cada año. */
  private caeEnFestivo({ fila }: FilaConPrestamo, festivo: FestivoReporte | null): boolean {
    const fecha = new Date(fila.fecha);
    return (
      !!festivo &&
      festivo.dia === fecha.getDate() &&
      festivo.mes === fecha.getMonth() + 1 &&
      (!festivo.esAnual || festivo.anio === fecha.getFullYear())
    );
  }

  /** Todas las filas de amortización de todos los préstamos, con los datos de su cliente. */
  private filasDePrestamos(): FilaConPrestamo[] {
    const clientes = this.clientesPorId();
    return this.almacen.leer<PrestamoEnMemoria>('prestamos').flatMap((prestamo) => {
      const cliente = clientes.get(prestamo.clienteId);
      const datos = {
        prestamo,
        cliente: cliente ? `${cliente.nombre} ${cliente.apellidoPaterno} ${cliente.apellidoMaterno}` : '',
      };
      return prestamo.amortizaciones.map((fila) => ({ ...datos, fila }));
    });
  }

  private clientesPorId(): Map<number, ClienteEnMemoria> {
    return new Map(this.almacen.leer<ClienteEnMemoria>('clientes').map((c) => [c.id, c]));
  }

  /** Deja las filas cuyo cliente tiene cada palabra buscada en su nombre o apellidos; sin distinguir mayúsculas ni acentos. */
  private delCliente(filas: FilaConPrestamo[], { busqueda }: { busqueda: string }): FilaConPrestamo[] {
    const palabras = this.palabras(busqueda);
    return filas.filter((f) => this.contieneTodas(f.cliente, palabras));
  }

  /** Una búsqueda vacía no tiene palabras y deja pasar todo. */
  private palabras(busqueda: string): string[] {
    return this.normalizar(busqueda).split(/\s+/).filter((palabra) => palabra !== '');
  }

  private contieneTodas(texto: string, palabras: string[]): boolean {
    const normalizado = this.normalizar(texto);
    return palabras.every((palabra) => normalizado.includes(palabra));
  }

  private normalizar(texto: string): string {
    return texto.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase().trim();
  }

  /** Descarta las filas de préstamos ya pagados. */
  private soloPrestamosActivos(filas: FilaConPrestamo[]): FilaConPrestamo[] {
    return filas.filter((f) => f.prestamo.estatus.nombre !== 'Pagado');
  }

  /** Pago Por Pagar cuya fecha es hoy; los atrasados de días anteriores no entran. */
  private seCobraHoy({ fila }: FilaConPrestamo): boolean {
    return fila.estatus.nombre === 'Por Pagar' && this.esHoy(fila.fecha);
  }

  private aFilaCobranza({ prestamo, cliente, fila }: FilaConPrestamo): FilaCobranza {
    return {
      prestamoId: prestamo.id,
      cliente,
      numero: fila.numero,
      fecha: fila.fecha,
      pago: fila.pago ?? 0,
      estatus: fila.estatus.nombre,
    };
  }

  /** Sin fila que lo cobre, el pago se cobra al crear el préstamo. */
  private aPagoMovido({ prestamo, cliente, fila }: FilaConPrestamo): PagoMovido {
    const cobro = prestamo.amortizaciones.find((a) => a.numero === fila.npPadre);
    return {
      prestamoId: prestamo.id,
      cliente,
      numero: fila.numero,
      fecha: fila.fecha,
      npCobro: fila.npPadre,
      fechaCobro: cobro?.fecha ?? prestamo.fechaCreacion,
      monto: this.pagoDiario(prestamo),
    };
  }

  /** Lo que se paga cada día: monto más interés entre los días del plazo (la fila del festivo quedó en ceros). */
  private pagoDiario({ prestamo }: PrestamoEnMemoria): number {
    const monto = prestamo.monto ?? 0;
    return (monto + (monto * prestamo.plazoDiario.porcentaje) / 100) / prestamo.plazoDiario.dias;
  }

  /** Se compara solo el día, sin la hora. */
  private esHoy(fecha: Date): boolean {
    return this.soloDia(fecha) === this.soloDia(new Date());
  }

  private soloDia(fecha: Date): number {
    return new Date(fecha.getFullYear(), fecha.getMonth(), fecha.getDate()).getTime();
  }
}
