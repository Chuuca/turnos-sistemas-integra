import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ReportesService, ReporteTaquero, ReporteRestaurante } from '../../core/services/reportes.service';
import { ConfigService } from '../../core/services/config.service';

type RangoTipo = 'hoy' | 'semana' | 'mes';

@Component({
  selector: 'app-reportes',
  imports: [CommonModule, RouterLink],
  templateUrl: './reportes.html',
  styleUrl: './reportes.css'
})
export class Reportes implements OnInit {
  private reportesService = inject(ReportesService);
  private configService = inject(ConfigService);

  modalidad = signal<'turno' | 'mesa' | null>(null);
  rangoActivo = signal<RangoTipo>('hoy');
  cargando = signal(false);

  reporteTaquero = signal<ReporteTaquero | null>(null);
  reporteRestaurante = signal<ReporteRestaurante | null>(null);

  private umbralSobremesa = 90;

  ngOnInit() {
    this.configService.config$.subscribe((config) => {
      if (!config) return;
      this.modalidad.set(config.modalidad);
      this.umbralSobremesa = config.restaurante.umbralSobremesaMin ?? 90;
      this.cargarReporte();
    });
  }

  cambiarRango(rango: RangoTipo) {
    this.rangoActivo.set(rango);
    this.cargarReporte();
  }

  private obtenerRango() {
    switch (this.rangoActivo()) {
      case 'hoy': return this.reportesService.rangoHoy();
      case 'semana': return this.reportesService.rangoSemana();
      case 'mes': return this.reportesService.rangoMes();
    }
  }

  async cargarReporte() {
    this.cargando.set(true);
    const rango = this.obtenerRango();

    if (this.modalidad() === 'turno') {
      const reporte = await this.reportesService.generarReporteTaquero(rango);
      this.reporteTaquero.set(reporte);
    } else if (this.modalidad() === 'mesa') {
      const reporte = await this.reportesService.generarReporteRestaurante(rango, this.umbralSobremesa);
      this.reporteRestaurante.set(reporte);
    }

    this.cargando.set(false);
  }
}