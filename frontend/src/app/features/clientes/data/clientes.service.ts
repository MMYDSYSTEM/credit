import { Service, inject } from '@angular/core';
import { Observable, of } from 'rxjs';
import { AlmacenMemoria } from '../../../shared/data/almacen-memoria';
import { Cliente, ClienteGuardar, PrestamoCliente } from './cliente.model';

/** Campos que se leen de los préstamos guardados en memoria; se borra al conectar la API. */
interface PrestamoEnMemoria {
  id: number;
  clienteId: number;
  fechaCreacion: Date;
  estatus: { nombre: string };
  prestamo: { tipoPrestamo: { nombre: string }; plazoDiario: { dias: number }; monto: number | null };
  amortizaciones: { pago: number | null }[];
}

/** Clientes EN MEMORIA mientras no exista la API; cada método indica su reemplazo. */
@Service()
export class ClientesService {
  private readonly almacen = inject(AlmacenMemoria);

  /** Reemplazo: GET /api/clientes */
  consultar(): Observable<Cliente[]> {
    return of(this.almacen.leer<Cliente>('clientes'));
  }

  /** Reemplazo: GET /api/clientes/:id */
  obtener(id: number): Observable<Cliente | undefined> {
    return of(this.almacen.leer<Cliente>('clientes').find((cliente) => cliente.id === id));
  }

  /** Reemplazo: GET /api/clientes/:id/prestamos */
  prestamosDelCliente(clienteId: number): Observable<PrestamoCliente[]> {
    const prestamos = this.almacen.leer<PrestamoEnMemoria>('prestamos');
    return of(prestamos.filter((p) => p.clienteId === clienteId).map((p) => this.resumirPrestamo(p)));
  }

  /** Reemplazo: PUT /api/clientes/:id */
  actualizar(id: number, datos: ClienteGuardar): Observable<Cliente> {
    return of(this.almacen.actualizar<Cliente>('clientes', { ...datos, id }));
  }

  /** Hace el papel del backend: arma el resumen con lo que guardó préstamos. */
  private resumirPrestamo(p: PrestamoEnMemoria): PrestamoCliente {
    return {
      id: p.id,
      fechaCreacion: p.fechaCreacion,
      tipo: p.prestamo.tipoPrestamo.nombre,
      dias: p.prestamo.plazoDiario.dias,
      monto: p.prestamo.monto ?? 0,
      totalPagar: p.amortizaciones.reduce((total, fila) => total + (fila.pago ?? 0), 0),
      estatus: p.estatus.nombre,
      pagado: p.estatus.nombre === 'Pagado',
    };
  }
}
