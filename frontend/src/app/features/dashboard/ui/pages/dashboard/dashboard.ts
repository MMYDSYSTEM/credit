import { Component, computed, inject, signal } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { FormField, form } from '@angular/forms/signals';
import { Select } from 'primeng/select';
import { forkJoin } from 'rxjs';
import { AuthService } from '../../../../../core/auth/auth.service';
import {
  AGRUPACIONES,
  METRICAS,
  METRICAS_COBRANZA,
  agrupar,
  calcularIndicadores,
  cobranzaPorDia,
  estadoDePagos,
} from '../../../data/dashboard.calculos';
import { Agrupacion, Formato, Metrica, MetricaCobranza } from '../../../data/dashboard.model';
import { DashboardService } from '../../../data/dashboard.service';
import { formatear } from '../../../data/escala';
import { BarraSegmentada } from '../../components/barra-segmentada/barra-segmentada';
import { GraficaBarras } from '../../components/grafica-barras/grafica-barras';
import { GraficaLinea } from '../../components/grafica-linea/grafica-linea';
import { Indicador } from '../../components/indicador/indicador';

/** Qué se analiza en cada gráfica; lo elige el usuario en las listas. */
interface Analisis {
  metrica: Metrica;
  agrupacion: Agrupacion;
  metricaCobranza: MetricaCobranza;
}

/** Días que muestra la gráfica de cobranza, desde hoy. */
const DIAS_COBRANZA = 30;

/** Página principal después del login: cifras del negocio y gráficas que cambian según lo que se quiera analizar. */
@Component({
  selector: 'app-dashboard',
  imports: [BarraSegmentada, FormField, GraficaBarras, GraficaLinea, Indicador, Select],
  templateUrl: './dashboard.html',
  styles: `
    /* Paleta validada (dataviz): serie 1 azul, 2 naranja, 3 aqua; en modo oscuro, los mismos tonos para fondo oscuro */
    :host {
      --serie-1: #257de0;
      --serie-2: #f47230;
      --serie-3: #00b894;
    }
    :host-context(.app-dark) {
      --serie-1: #338ced;
      --serie-2: #e76624;
      --serie-3: #00a888;
    }
  `,
})
export class Dashboard {
  private readonly dashboard = inject(DashboardService);
  protected readonly usuario = inject(AuthService).usuario;

  protected readonly hoy = new Date();
  protected readonly diasCobranza = DIAS_COBRANZA;
  protected readonly metricas = METRICAS;
  protected readonly agrupaciones = AGRUPACIONES;
  protected readonly metricasCobranza = METRICAS_COBRANZA;

  protected readonly datos = rxResource({
    stream: () => forkJoin({ prestamos: this.dashboard.prestamos(), clientes: this.dashboard.totalClientes() }),
  });

  protected readonly analisis = signal<Analisis>({ metrica: 'montoPrestado', agrupacion: 'mes', metricaCobranza: 'monto' });
  protected readonly formularioAnalisis = form(this.analisis);

  private readonly prestamos = computed(() => this.datos.value()?.prestamos ?? []);

  protected readonly indicadores = computed(() =>
    calcularIndicadores(this.prestamos(), this.datos.value()?.clientes ?? 0, this.hoy),
  );

  protected readonly barras = computed(() => agrupar(this.prestamos(), this.analisis().metrica, this.analisis().agrupacion));
  protected readonly formatoBarras = computed<Formato>(() => (this.analisis().metrica === 'prestamos' ? 'numero' : 'moneda'));

  protected readonly cobranza = computed(() =>
    cobranzaPorDia(this.prestamos(), this.hoy, DIAS_COBRANZA, this.analisis().metricaCobranza),
  );
  protected readonly formatoCobranza = computed<Formato>(() => (this.analisis().metricaCobranza === 'monto' ? 'moneda' : 'numero'));

  protected readonly estados = computed(() => estadoDePagos(this.prestamos()));

  protected readonly nombreMetrica = computed(() => this.etiqueta(this.metricas, this.analisis().metrica));
  protected readonly nombreAgrupacion = computed(() => this.etiqueta(this.agrupaciones, this.analisis().agrupacion));
  protected readonly nombreMetricaCobranza = computed(() => this.etiqueta(this.metricasCobranza, this.analisis().metricaCobranza));

  protected moneda(valor: number): string {
    return formatear(valor, 'moneda');
  }

  protected numero(valor: number): string {
    return formatear(valor, 'numero');
  }

  private etiqueta<T>(opciones: { valor: T; etiqueta: string }[], valor: T): string {
    return opciones.find((o) => o.valor === valor)?.etiqueta ?? '';
  }
}
