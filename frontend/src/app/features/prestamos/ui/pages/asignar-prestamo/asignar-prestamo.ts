import { Component, computed, effect, inject, input, numberAttribute, signal } from '@angular/core';
import { apply, applyWhen, form } from '@angular/forms/signals';
import { Router } from '@angular/router';
import { ButtonDirective } from 'primeng/button';
import { StepperModule } from 'primeng/stepper';
import { generarTabla } from '../../../data/amortizacion.calculos';
import { DIAS_FESTIVOS, NIVELES_PRESTAMO, PLAZOS_DIARIOS, TIPOS_PRESTAMO } from '../../../data/catalogos-prestamo';
import { AsignacionPrestamo, ClienteGuardado, PrestamoGuardado, SolicitudPrestamo } from '../../../data/prestamo.model';
import { PrestamosService } from '../../../data/prestamos.service';
import { validarDiario } from '../../../data/prestamo.validadores';
import { validarPersona } from '../../../../../shared/data/persona.validadores';
import { AlertasService } from '../../../../../shared/ui/alertas/alertas.service';
import { CondicionesPrestamo } from '../../components/condiciones-prestamo/condiciones-prestamo';
import { RegistroCliente } from '../../components/registro-cliente/registro-cliente';
import { TablaAmortizacion } from '../../components/tabla-amortizacion/tabla-amortizacion';

const ULTIMO_PASO = 3;

@Component({
  selector: 'app-asignar-prestamo',
  imports: [StepperModule, ButtonDirective, RegistroCliente, CondicionesPrestamo, TablaAmortizacion],
  templateUrl: './asignar-prestamo.html',
  host: { '(document:keydown.enter)': 'siguienteConEnter($event)' },
})
export class AsignarPrestamo {
  private readonly prestamos = inject(PrestamosService);
  private readonly router = inject(Router);
  private readonly alertas = inject(AlertasService);

  /** Query param opcional: si viene, el paso 1 se llena con ese cliente y sus datos se pueden corregir. */
  readonly clienteId = input(undefined, { transform: numberAttribute });

  /** Se activa al cargar el cliente existente: el préstamo queda en ese cliente y al terminar se regresa a sus préstamos. */
  private readonly clienteExistente = signal(false);

  protected readonly ultimoPaso = ULTIMO_PASO;
  protected readonly guardando = signal(false);
  protected readonly paso = signal(1);

  protected readonly modelo = signal<AsignacionPrestamo>({
    cliente: { nombre: '', apellidoPaterno: '', apellidoMaterno: '', curp: '', rfc: '', email: '' },
    prestamo: {
      tipoPrestamo: TIPOS_PRESTAMO[0],
      plazoDiario: PLAZOS_DIARIOS[0],
      nivelPrestamo: NIVELES_PRESTAMO[0],
      monto: null,
      fechaEntrega: new Date(),
    },
  });
  protected readonly formulario = form(this.modelo, (f) => {
    apply(f.cliente, validarPersona);
    applyWhen(f.prestamo, ({ value }) => value().tipoPrestamo.id === TIPOS_PRESTAMO[0].id, validarDiario);
  });

  private readonly seccionesPorPaso = [this.formulario.cliente, this.formulario.prestamo];

  /** Tabla estimada con lo capturado; se muestra en el paso 3 y se envía al guardar. */
  protected readonly tablaEstimada = computed(() => generarTabla(this.formulario.prestamo().value(), DIAS_FESTIVOS));

  constructor() {
    effect(() => this.cargarCliente(this.clienteId()));
  }

  /** Llena el paso 1 con los datos del cliente existente. */
  private cargarCliente(id: number | undefined): void {
    if (!id) return;
    this.prestamos.obtenerCliente(id).subscribe((cliente) => {
      if (cliente) this.llenarCliente(cliente);
    });
  }

  private llenarCliente({ id: _id, ...datos }: ClienteGuardado): void {
    this.formulario.cliente().value.set(datos);
    this.clienteExistente.set(true);
  }

  protected anterior(): void {
    this.paso.update(p => Math.max(1, p - 1));
  }

  protected siguiente(): void {
    const seccion = this.seccionesPorPaso[this.paso() - 1];
    seccion().markAsTouched();
    if (seccion().invalid()) return; // con errores se queda en el paso y los muestra junto a cada campo
    this.paso.update(p => Math.min(ULTIMO_PASO, p + 1));
  }

  /** Enter equivale a «Siguiente»; nunca guarda. */
  protected siguienteConEnter(event: Event): void {
    if (this.paso() >= ULTIMO_PASO || this.enterYaUsado(event)) return;
    this.siguiente();
  }

  /** Un control ya usó Enter (por ejemplo, para elegir una opción) o el foco está en un botón o enlace. */
  private enterYaUsado(event: Event): boolean {
    return event.defaultPrevented || (event.target instanceof Element && event.target.closest('button, a') !== null);
  }

  protected guardar(): void {
    this.formulario().markAsTouched();
    if (this.formulario().invalid()) return;

    this.guardando.set(true);
    this.prestamos.agregar(this.crearSolicitud()).subscribe({
      next: (prestamo) => this.irAlTerminar(prestamo),
      error: (error: Error) => this.alFallarGuardado(error),
    });
  }

  /**
   * Si el préstamo se abrió desde un cliente, regresa a sus préstamos con una alerta.
   * Si no, lleva a Clientes y le pasa qué cliente resaltar; el aviso no viaja en la URL, así no se repite al recargar.
   */
  private irAlTerminar(prestamo: PrestamoGuardado): void {
    if (this.clienteExistente()) {
      this.alertas.exito('Préstamo creado correctamente.');
      this.router.navigate(['/clientes', prestamo.clienteId, 'prestamos']);
      return;
    }
    this.router.navigate(['/clientes'], { state: { prestamoCreado: { clienteId: prestamo.clienteId } } });
  }

  /** Deja de mostrar "guardando" y avisa el motivo, por ejemplo un préstamo sin pagar. */
  private alFallarGuardado(error: Error): void {
    this.guardando.set(false);
    this.alertas.error(error.message);
  }

  /** Une lo capturado con la tabla de amortización y, si se abrió desde un cliente, su id. */
  private crearSolicitud(): SolicitudPrestamo {
    const clienteId = this.clienteExistente() ? this.clienteId() : undefined;
    return { ...this.modelo(), clienteId, amortizaciones: this.tablaEstimada() };
  }
}
