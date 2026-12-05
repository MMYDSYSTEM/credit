export interface Cliente {
  id: number;
  nombre: string;
  apellidoPaterno: string;
  apellidoMaterno: string;
  curp: string;
  rfc: string;
  email: string;
}

/** Resumen de un préstamo del cliente, para la página de sus préstamos. */
export interface PrestamoCliente {
  id: number;
  fechaCreacion: Date;
  tipo: string;
  dias: number;
  monto: number;
  totalPagar: number;
  estatus: string;
  /** El préstamo ya está Pagado; si alguno no lo está, el cliente no puede recibir otro. */
  pagado: boolean;
}

/** Datos que se capturan al editar un cliente (todo menos el id). */
export type ClienteGuardar = Omit<Cliente, 'id'>;
