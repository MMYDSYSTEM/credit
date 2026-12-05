import { Component, computed, input, signal } from '@angular/core';
import { Formato, PuntoFecha } from '../../../data/dashboard.model';
import { formatear, formatearCorto, marcasEje } from '../../../data/escala';

/** Ocupa todo el ancho de la página: lienzo ancho para que el texto no se agrande al escalar. */
const ANCHO = 1200;
const ALTO = 300;
const MARGEN = { arriba: 20, derecha: 16, abajo: 36, izquierda: 72 };
/** Cada cuántos días se escribe la fecha en el eje X. */
const CADA_DIAS = 5;
const DIA = new Intl.DateTimeFormat('es-MX', { day: '2-digit', month: 'short' });
const DIA_LARGO = new Intl.DateTimeFormat('es-MX', { weekday: 'long', day: 'numeric', month: 'long' });

/** Línea de una sola serie en el tiempo, con cruz y tooltip al pasar el cursor, y vista de tabla. */
@Component({
  selector: 'app-grafica-linea',
  templateUrl: './grafica-linea.html',
  styleUrl: '../graficas.css',
})
export class GraficaLinea {
  readonly datos = input<PuntoFecha[]>([]);
  readonly formato = input<Formato>('numero');
  readonly nombreValor = input('Valor');

  protected readonly ancho = ANCHO;
  protected readonly alto = ALTO;
  protected readonly margen = MARGEN;
  protected readonly base = ALTO - MARGEN.abajo;

  protected readonly activo = signal<number | null>(null);
  protected readonly verTabla = signal(false);

  protected readonly marcas = computed(() => marcasEje(Math.max(0, ...this.datos().map((d) => d.valor))));
  private readonly tope = computed(() => this.marcas().at(-1) || 1);
  private readonly paso = computed(() => (ANCHO - MARGEN.izquierda - MARGEN.derecha) / Math.max(1, this.datos().length - 1));

  protected readonly puntos = computed(() =>
    this.datos().map((d, i) => ({
      x: MARGEN.izquierda + this.paso() * i,
      y: this.y(d.valor),
      fecha: DIA.format(d.fecha).replace('.', ''),
      fechaLarga: DIA_LARGO.format(d.fecha),
      texto: formatear(d.valor, this.formato()),
      conFecha: i % CADA_DIAS === 0,
    })),
  );

  protected readonly ruta = computed(() =>
    this.puntos().map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' '),
  );

  protected y(valor: number): number {
    return this.base - (valor / this.tope()) * (this.base - MARGEN.arriba);
  }

  protected corto(valor: number): string {
    return formatearCorto(valor, this.formato());
  }

  protected porcentajeX(x: number): number {
    return (x / ANCHO) * 100;
  }

  protected porcentajeY(y: number): number {
    return (y / ALTO) * 100;
  }
}
