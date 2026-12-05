export interface DatosCliente {
  nombre: string;
  apellidoPaterno: string;
  apellidoMaterno: string;
  curp: string;
  rfc: string;
  email: string;
}

export interface TipoPrestamo {
  id: number;
  nombre: string;
}

export interface PlazoDiario {
  id: number;
  dias: number;
  porcentaje: number;
}

export interface NivelPrestamo {
  id: number;
  nombre: string;
  montoMaximo: number;
}

export interface TipoDiaFestivo{
  id: number;
  nombre: string;
}

export interface DiaFestivo {
  id: number;
  descripcion: string;
  dia: number;
  mes: number;
  anio: number;
  tipoDiaFestivo: TipoDiaFestivo;
  esAnual: boolean;
}

export interface Prestamo {
  tipoPrestamo: TipoPrestamo;
  plazoDiario: PlazoDiario;
  nivelPrestamo: NivelPrestamo;
  monto: number | null;
  fechaEntrega: Date | null;
}

export interface AsignacionPrestamo {
  cliente: DatosCliente;
  prestamo: Prestamo;
}

/** Lo que se envía al backend al guardar: lo capturado más la tabla de amortización generada. */
export interface SolicitudPrestamo extends AsignacionPrestamo {
  /** Cliente ya registrado del que se abrió el formulario; sin valor si se captura desde el menú. */
  clienteId?: number;
  amortizaciones: Amortizacion[];
}

export interface EstatusPrestamo {
  id: number;
  nombre: string;
}

/** Cliente como lo guarda el backend. */
export interface ClienteGuardado extends DatosCliente {
  id: number;
}

/** Préstamo ya guardado. */
export interface PrestamoGuardado extends SolicitudPrestamo {
  id: number;
  clienteId: number;
  fechaCreacion: Date;
  estatus: EstatusPrestamo;
}

export interface EstatusPago {
  id: number;
  nombre: string;
}

export interface Amortizacion {
  numero: number;
  fecha: Date;
  pago: number | null;
  capital: number | null;
  interes: number | null;
  extra: number | null;
  estatus: EstatusPago;
  /** Fecha en que se pagó; solo tiene valor cuando el estatus es Pagado. */
  fechaPagada: Date | undefined;
  porCobrar: boolean;
  inhabil: boolean;
  /** El pago de este inhábil ya se sumó a un día por cobrar posterior. */
  inhabilSumado: boolean;
  anticipado: boolean;
  /** El pago de este anticipado ya se sumó a un día por cobrar anterior. */
  anticipadoSumado: boolean;
  recorrido: boolean;
  agregado: boolean;
  /** Su pago se movió a otro día o solo se saltó: se muestra como referencia y ninguna regla posterior la toma en cuenta. */
  referencia: boolean;
  /** NP de la fila que cobra el monto de esta fecha; sin valor si el monto se cobra en su propia fecha o no se movió. */
  npPadre: number | undefined;
}
