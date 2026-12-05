import { Service, inject } from '@angular/core';
import { Observable, of, throwError } from 'rxjs';
import { AlmacenMemoria } from '../../../shared/data/almacen-memoria';
import { ESTATUS_PRESTAMO } from './catalogos-prestamo';
import { ClienteGuardado, EstatusPrestamo, PrestamoGuardado, SolicitudPrestamo } from './prestamo.model';

/** Préstamos EN MEMORIA mientras no exista la API; cada método indica su reemplazo. */
@Service()
export class PrestamosService {
  private readonly almacen = inject(AlmacenMemoria);

  /**
   * Reemplazo: POST /api/prestamos. Hace el papel del backend: rechaza si el cliente tiene un préstamo sin pagar,
   * guarda los datos del cliente y crea el préstamo como Asignado.
   */
  agregar(solicitud: SolicitudPrestamo): Observable<PrestamoGuardado> {
    const existente = this.buscarCliente(solicitud);
    if (existente && this.tienePrestamoSinPagar(existente.id)) {
      return throwError(() => new Error('El cliente ya tiene un préstamo sin pagar.'));
    }

    const cliente = this.guardarCliente(solicitud, existente);
    const prestamo = this.almacen.agregar<PrestamoGuardado>('prestamos', {
      ...solicitud,
      clienteId: cliente.id,
      fechaCreacion: new Date(),
      estatus: this.estatusPrestamo('Asignado'),
    });
    return of(prestamo);
  }

  /** Reemplazo: GET /api/clientes/:id (solo los datos que necesita el registro del préstamo). */
  obtenerCliente(id: number): Observable<ClienteGuardado | undefined> {
    return of(this.almacen.leer<ClienteGuardado>('clientes').find((c) => c.id === id));
  }

  /** Reemplazo: GET /api/prestamos/:id (el backend devuelve el cliente con sus datos actuales). */
  obtener(id: number): Observable<PrestamoGuardado | undefined> {
    const prestamo = this.almacen.leer<PrestamoGuardado>('prestamos').find((p) => p.id === id);
    return of(prestamo && this.conClienteActual(prestamo));
  }

  /** Hace el papel del backend: si el cliente se editó después, muestra sus datos actuales. */
  private conClienteActual(prestamo: PrestamoGuardado): PrestamoGuardado {
    const cliente = this.almacen.leer<ClienteGuardado>('clientes').find((c) => c.id === prestamo.clienteId);
    return cliente ? { ...prestamo, cliente } : prestamo;
  }

  /** Cliente del que se abrió el formulario o, si se capturó desde el menú, el que tiene la misma CURP. */
  private buscarCliente({ clienteId, cliente }: SolicitudPrestamo): ClienteGuardado | undefined {
    const clientes = this.almacen.leer<ClienteGuardado>('clientes');
    return clienteId ? clientes.find((c) => c.id === clienteId) : clientes.find((c) => c.curp === cliente.curp);
  }

  /** Algún préstamo del cliente sigue sin estatus Pagado. */
  private tienePrestamoSinPagar(clienteId: number): boolean {
    return this.almacen
      .leer<PrestamoGuardado>('prestamos')
      .some((p) => p.clienteId === clienteId && p.estatus.id !== this.estatusPrestamo('Pagado').id);
  }

  /**
   * Abierto desde el cliente: guarda los datos editados en ese cliente.
   * Desde el menú: reutiliza el de la misma CURP sin cambiarlo, o registra uno nuevo.
   */
  private guardarCliente(solicitud: SolicitudPrestamo, existente: ClienteGuardado | undefined): ClienteGuardado {
    if (existente && solicitud.clienteId) {
      return this.almacen.actualizar<ClienteGuardado>('clientes', { ...solicitud.cliente, id: existente.id });
    }
    return existente ?? this.almacen.agregar<ClienteGuardado>('clientes', solicitud.cliente);
  }

  /** Busca el estatus en el catálogo por su nombre. */
  private estatusPrestamo(nombre: string): EstatusPrestamo {
    return ESTATUS_PRESTAMO.find((estatus) => estatus.nombre === nombre)!;
  }
}
