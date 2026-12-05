import { Service, inject } from '@angular/core';
import { AlmacenMemoria } from '../../../shared/data/almacen-memoria';
import { establecerPagado, estatusPago, generarTabla } from './amortizacion.calculos';
import { DIAS_FESTIVOS, ESTATUS_PAGO, ESTATUS_PRESTAMO, NIVELES_PRESTAMO, PLAZOS_DIARIOS, TIPOS_PRESTAMO } from './catalogos-prestamo';
import { Amortizacion, ClienteGuardado, DatosCliente, NivelPrestamo, PlazoDiario, Prestamo, PrestamoGuardado } from './prestamo.model';

const TOTAL_CLIENTES = 100;
const DIAS_ENTRE_PRESTAMOS = 30; // margen tras el plazo para que no se encimen los préstamos de un cliente
const DIAS_PLAZO = 30; // los préstamos de prueba solo usan el plazo de 30 días
const MONTO_MAXIMO_PLAZO = 2000; // en el plazo de 30 días ningún préstamo pasa de $2,000
const DIAS_CON_COBRO = 31; // los pagos Por Pagar de los préstamos activos se reparten de hoy a 30 días después
const NOMBRES = [
  { nombre: 'María', sexo: 'M' },
  { nombre: 'José', sexo: 'H' },
  { nombre: 'Guadalupe', sexo: 'M' },
  { nombre: 'Juan', sexo: 'H' },
  { nombre: 'Ana', sexo: 'M' },
  { nombre: 'Luis', sexo: 'H' },
  { nombre: 'Rosa', sexo: 'M' },
  { nombre: 'Carlos', sexo: 'H' },
  { nombre: 'Laura', sexo: 'M' },
  { nombre: 'Miguel', sexo: 'H' },
];
const APELLIDOS = ['Hernández', 'García', 'Martínez', 'López', 'González', 'Pérez', 'Rodríguez', 'Sánchez', 'Ramírez', 'Cruz', 'Flores', 'Gómez'];

/** Clientes y préstamos de prueba en memoria. Se borra al conectar la API. */
@Service()
export class DatosPrueba {
  private readonly almacen = inject(AlmacenMemoria);
  private readonly hoy = this.soloDia(new Date());

  /** Guarda los catálogos, cada cliente y, después, sus préstamos. */
  cargar(): void {
    this.cargarCatalogos();
    this.crearClientes().forEach((datos, i) => {
      const cliente = this.almacen.agregar<ClienteGuardado>('clientes', datos);
      this.crearPrestamos(cliente, i).forEach((p) => this.almacen.agregar<PrestamoGuardado>('prestamos', p));
    });
  }

  /**
   * Copia los catálogos a memoria para que la sección Catálogos los pueda consultar y editar.
   * Los nombres de colección son el contrato con esa sección (como 'clientes' y 'prestamos').
   */
  private cargarCatalogos(): void {
    this.guardarCatalogo('catalogo-tipos-prestamo', TIPOS_PRESTAMO);
    this.guardarCatalogo('catalogo-plazos-diarios', PLAZOS_DIARIOS);
    this.guardarCatalogo('catalogo-niveles-prestamo', NIVELES_PRESTAMO);
    this.guardarCatalogo('catalogo-tipos-dia-festivo', this.tiposDiaFestivo());
    this.guardarCatalogo('catalogo-dias-festivos', DIAS_FESTIVOS);
    this.guardarCatalogo('catalogo-estatus-pago', ESTATUS_PAGO);
    this.guardarCatalogo('catalogo-estatus-prestamo', ESTATUS_PRESTAMO);
  }

  /** Cada registro recibe un id nuevo y consecutivo en memoria. */
  private guardarCatalogo<T extends { id: number }>(coleccion: string, registros: T[]): void {
    registros.forEach(({ id, ...registro }) => this.almacen.agregar<T>(coleccion, registro as Omit<T, 'id'>));
  }

  /** Los tipos de día festivo no tienen catálogo propio: se toman, sin repetir, de los días festivos. */
  private tiposDiaFestivo(): { id: number; nombre: string }[] {
    const tipos = DIAS_FESTIVOS.map((festivo) => festivo.tipoDiaFestivo);
    return tipos.filter((tipo, i) => tipos.findIndex((otro) => otro.id === tipo.id) === i).sort((a, b) => a.id - b.id);
  }

  private crearClientes(): DatosCliente[] {
    return Array.from({ length: TOTAL_CLIENTES }, (_, i) => this.crearCliente(i));
  }

  /** Nombre y apellido paterno cambian juntos sin repetirse; CURP y RFC llevan el índice para ser únicos. */
  private crearCliente(i: number): DatosCliente {
    const { nombre, sexo } = NOMBRES[i % NOMBRES.length];
    const apellidoPaterno = APELLIDOS[Math.floor(i / NOMBRES.length) % APELLIDOS.length];
    const apellidoMaterno = APELLIDOS[(i + 1) % APELLIDOS.length];
    const base =
      this.letras(apellidoPaterno, 2) + this.letras(apellidoMaterno, 1) + this.letras(nombre, 1) + this.fechaNacimiento(i);
    const consecutivo = String(i).padStart(2, '0');
    return {
      nombre,
      apellidoPaterno,
      apellidoMaterno,
      curp: `${base}${sexo}DFXXX${consecutivo}`,
      rfc: `${base}A${consecutivo}`,
      email: `${this.sinAcentos(nombre)}.${this.sinAcentos(apellidoPaterno)}${i + 1}@example.com`.toLowerCase(),
    };
  }

  /** El último préstamo queda activo; los anteriores, pagados. */
  private crearPrestamos(cliente: ClienteGuardado, i: number): Omit<PrestamoGuardado, 'id'>[] {
    const entregas = this.fechasDeEntrega(i);
    return entregas.map((entrega, k) =>
      k === entregas.length - 1
        ? this.crearPrestamoActivo(cliente, this.crearCondiciones(i, k, entrega), i)
        : this.crearPrestamoPagado(cliente, this.crearCondiciones(i, k, entrega)),
    );
  }

  /** De la más antigua a la más reciente; la del activo cae entre hoy y hace 6 días. */
  private fechasDeEntrega(i: number): Date[] {
    const cantidad = i % 3 === 0 ? 3 : 2;
    const activo = this.diasAntes(this.hoy, i % 7);
    return Array.from({ length: cantidad }, (_, k) => cantidad - 1 - k).map((atras) =>
      this.diasAntes(activo, atras * (DIAS_PLAZO + DIAS_ENTRE_PRESTAMOS)),
    );
  }

  /** Plazo de 30 días, leído del catálogo. */
  private plazoDePrueba(): PlazoDiario {
    return PLAZOS_DIARIOS.find((plazo) => plazo.dias === DIAS_PLAZO)!;
  }

  /** El menor entre el máximo del nivel y el máximo del plazo de 30 días. */
  private montoMaximo(nivel: NivelPrestamo): number {
    return Math.min(nivel.montoMaximo, MONTO_MAXIMO_PLAZO);
  }

  private crearCondiciones(i: number, k: number, fechaEntrega: Date): Prestamo {
    const nivelPrestamo = NIVELES_PRESTAMO[(i + k) % NIVELES_PRESTAMO.length];
    return {
      tipoPrestamo: TIPOS_PRESTAMO[0],
      plazoDiario: this.plazoDePrueba(),
      nivelPrestamo,
      monto: this.montoMaximo(nivelPrestamo) - 500 * (i % 3),
      fechaEntrega,
    };
  }

  /** Préstamo terminado: todos sus pagos cubiertos. */
  private crearPrestamoPagado(cliente: ClienteGuardado, prestamo: Prestamo): Omit<PrestamoGuardado, 'id'> {
    const tabla = generarTabla(prestamo, DIAS_FESTIVOS);
    return this.armarPrestamo(cliente, prestamo, this.pagarTodo(tabla, prestamo.fechaEntrega!), 'Pagado');
  }

  /**
   * Préstamo en cobro con un solo pago Por Pagar, en un día entre hoy y 30 días después (distinto según el cliente),
   * para probar la cobranza de cualquier día del mes: lo anterior queda Pagado y lo posterior Pendiente.
   */
  private crearPrestamoActivo(cliente: ClienteGuardado, prestamo: Prestamo, i: number): Omit<PrestamoGuardado, 'id'> {
    const entrega = prestamo.fechaEntrega!;
    const tabla = generarTabla(prestamo, DIAS_FESTIVOS);
    const cobros = this.cobrosDelMes(tabla, entrega);
    const porPagar = this.fechaDeCobro(cobros[i % cobros.length], entrega);
    return this.armarPrestamo(cliente, prestamo, this.marcarHasta(tabla, entrega, porPagar), 'Activo');
  }

  private armarPrestamo(
    cliente: ClienteGuardado,
    prestamo: Prestamo,
    amortizaciones: Amortizacion[],
    estatus: string,
  ): Omit<PrestamoGuardado, 'id'> {
    return {
      cliente,
      clienteId: cliente.id,
      prestamo,
      amortizaciones,
      fechaCreacion: prestamo.fechaEntrega!,
      estatus: ESTATUS_PRESTAMO.find((e) => e.nombre === estatus)!,
    };
  }

  private pagarTodo(filas: Amortizacion[], entrega: Date): Amortizacion[] {
    return filas.map((fila) => (this.esCobro(fila) ? establecerPagado(fila, this.fechaDeCobro(fila, entrega)) : fila));
  }

  /** Filas que se cobran de hoy a 30 días después, en orden de fecha. */
  private cobrosDelMes(filas: Amortizacion[], entrega: Date): Amortizacion[] {
    const limite = this.diasDespues(this.hoy, DIAS_CON_COBRO - 1);
    return filas.filter((fila) => {
      const cobro = this.fechaDeCobro(fila, entrega);
      return this.esCobro(fila) && cobro >= this.hoy && cobro <= limite;
    });
  }

  /** Pagado antes del día indicado, Por Pagar en ese día y Pendiente después. */
  private marcarHasta(filas: Amortizacion[], entrega: Date, porPagar: Date): Amortizacion[] {
    return filas.map((fila) => {
      if (!this.esCobro(fila)) return fila;
      const cobro = this.fechaDeCobro(fila, entrega);
      if (cobro < porPagar) return establecerPagado(fila, cobro);
      return { ...fila, estatus: estatusPago(cobro.getTime() === porPagar.getTime() ? 'Por Pagar' : 'Pendiente') };
    });
  }

  /** Fila con monto que se cobra; las de referencia quedaron en ceros. */
  private esCobro(fila: Amortizacion): boolean {
    return !fila.referencia && (fila.pago ?? 0) > 0;
  }

  /** Un anticipado sin día anterior (nace Por Pagar) se cobra al entregar el préstamo; las demás, en su fecha. */
  private fechaDeCobro(fila: Amortizacion, entrega: Date): Date {
    return fila.anticipado && !fila.anticipadoSumado ? entrega : fila.fecha;
  }

  private fechaNacimiento(i: number): string {
    const anio = String(60 + (i % 40)).padStart(2, '0');
    const mes = String((i % 12) + 1).padStart(2, '0');
    const dia = String((i % 28) + 1).padStart(2, '0');
    return anio + mes + dia;
  }

  private letras(texto: string, cantidad: number): string {
    return this.sinAcentos(texto).slice(0, cantidad).toUpperCase();
  }

  private sinAcentos(texto: string): string {
    return texto.normalize('NFD').replace(/\p{Diacritic}/gu, '');
  }

  private diasAntes(fecha: Date, dias: number): Date {
    return new Date(fecha.getFullYear(), fecha.getMonth(), fecha.getDate() - dias);
  }

  private diasDespues(fecha: Date, dias: number): Date {
    return new Date(fecha.getFullYear(), fecha.getMonth(), fecha.getDate() + dias);
  }

  private soloDia(fecha: Date): Date {
    return new Date(fecha.getFullYear(), fecha.getMonth(), fecha.getDate());
  }
}
