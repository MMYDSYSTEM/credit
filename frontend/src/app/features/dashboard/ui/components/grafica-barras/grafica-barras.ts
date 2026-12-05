import { Component, computed, input, signal } from '@angular/core';
import { Formato, Punto } from '../../../data/dashboard.model';
import { formatear, formatearCorto, marcasEje, rutaBarra } from '../../../data/escala';

const ANCHO = 640;
const ALTO = 280;
const MARGEN = { arriba: 24, derecha: 12, abajo: 40, izquierda: 72 };
const BARRA_MAXIMA = 24;

/** Gráfica de columnas de una sola serie, con tooltip al pasar el cursor y vista de tabla. */
@Component({
  selector: 'app-grafica-barras',
  templateUrl: './grafica-barras.html',
  styleUrl: '../graficas.css',
})
export class GraficaBarras {
  readonly datos = input<Punto[]>([]);
  readonly formato = input<Formato>('numero');
  /** Nombre de lo que se mide, para el tooltip y la tabla. */
  readonly nombreValor = input('Valor');
  readonly nombreGrupo = input('Grupo');

  protected readonly ancho = ANCHO;
  protected readonly alto = ALTO;
  protected readonly margen = MARGEN;
  protected readonly base = ALTO - MARGEN.abajo;

  protected readonly activo = signal<number | null>(null);
  protected readonly verTabla = signal(false);

  protected readonly marcas = computed(() => marcasEje(Math.max(0, ...this.datos().map((d) => d.valor))));
  private readonly tope = computed(() => this.marcas().at(-1) || 1);
  private readonly banda = computed(() => (ANCHO - MARGEN.izquierda - MARGEN.derecha) / Math.max(1, this.datos().length));
  /** Índice de la barra más alta: la única con su valor escrito encima. */
  private readonly indiceMaximo = computed(() => {
    const valores = this.datos().map((d) => d.valor);
    return valores.indexOf(Math.max(...valores));
  });

  protected readonly barras = computed(() =>
    this.datos().map((d, i) => {
      const banda = this.banda();
      const ancho = Math.min(BARRA_MAXIMA, banda * 0.6);
      const x = MARGEN.izquierda + banda * i + (banda - ancho) / 2;
      const alto = (d.valor / this.tope()) * (this.base - MARGEN.arriba);
      return {
        ...d,
        ruta: rutaBarra(x, this.base, ancho, alto),
        centro: x + ancho / 2,
        arriba: this.base - alto,
        inicioBanda: MARGEN.izquierda + banda * i,
        banda,
        texto: formatear(d.valor, this.formato()),
        conEtiqueta: i === this.indiceMaximo() && d.valor > 0,
      };
    }),
  );

  protected y(valor: number): number {
    return this.base - (valor / this.tope()) * (this.base - MARGEN.arriba);
  }

  protected corto(valor: number): string {
    return formatearCorto(valor, this.formato());
  }

  /** Posición del tooltip en % del ancho, para que acompañe a la barra al cambiar el tamaño. */
  protected porcentajeX(x: number): number {
    return (x / ANCHO) * 100;
  }

  protected porcentajeY(y: number): number {
    return (y / ALTO) * 100;
  }
}
