import { Service, inject } from '@angular/core';
import { Observable, of } from 'rxjs';
import { AlmacenMemoria } from '../../../shared/data/almacen-memoria';
import { PagoDashboard, PrestamoDashboard } from './dashboard.model';

/* Campos que se leen de lo guardado en memoria; se borran al conectar la API. */
interface PrestamoEnMemoria {
  id: number;
  fechaCreacion: Date;
  estatus: { nombre: string };
  prestamo: { monto: number | null; nivelPrestamo: { nombre: string }; plazoDiario: { dias: number } };
  amortizaciones: { fecha: Date; pago: number | null; estatus: { nombre: string }; referencia: boolean }[];
}

/** Datos del dashboard EN MEMORIA mientras no exista la API; cada método indica su reemplazo. */
@Service()
export class DashboardService {
  private readonly almacen = inject(AlmacenMemoria);

  /** Reemplazo: GET /api/dashboard/prestamos */
  prestamos(): Observable<PrestamoDashboard[]> {
    return of(this.almacen.leer<PrestamoEnMemoria>('prestamos').map((p) => this.aPrestamoDashboard(p)));
  }

  /** Reemplazo: GET /api/dashboard/clientes/total */
  totalClientes(): Observable<number> {
    return of(this.almacen.leer('clientes').length);
  }

  private aPrestamoDashboard(p: PrestamoEnMemoria): PrestamoDashboard {
    return {
      id: p.id,
      fechaCreacion: p.fechaCreacion,
      monto: p.prestamo.monto ?? 0,
      nivel: p.prestamo.nivelPrestamo.nombre,
      plazoDias: p.prestamo.plazoDiario.dias,
      estatus: p.estatus.nombre,
      pagos: p.amortizaciones.filter((a) => !a.referencia && (a.pago ?? 0) > 0).map((a) => this.aPago(a)),
    };
  }

  private aPago(a: PrestamoEnMemoria['amortizaciones'][number]): PagoDashboard {
    return { fecha: a.fecha, pago: a.pago ?? 0, estatus: a.estatus.nombre };
  }
}
