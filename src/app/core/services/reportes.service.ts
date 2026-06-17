import { Injectable, inject } from '@angular/core';
import { HistorialService } from './historial.service';
import { FilaEsperaService } from './fila-espera.service';

export interface RangoFecha {
  desde: Date;
  hasta: Date;
}

export interface ReporteTaquero {
  turnosAtendidos: number;
  turnosCancelados: number;
  tiempoPromedioAtencionMin: number | null;
}

export interface ReporteRestaurante {
  mesasAtendidas: number;
  clientesAbandonaron: number;
  tiempoPromedioEsperaMin: number | null;
  tiempoPromedioAtencionMin: number | null;
  mesasConSobremesa: number;
}

@Injectable({ providedIn: 'root' })
export class ReportesService {
  private historialService = inject(HistorialService);
  private filaEsperaService = inject(FilaEsperaService);

  // ── Rangos de fecha predefinidos ──
  rangoHoy(): RangoFecha {
    const desde = new Date();
    desde.setHours(0, 0, 0, 0);
    const hasta = new Date();
    hasta.setHours(23, 59, 59, 999);
    return { desde, hasta };
  }

  rangoSemana(): RangoFecha {
    const hasta = new Date();
    hasta.setHours(23, 59, 59, 999);
    const desde = new Date();
    desde.setDate(desde.getDate() - 7);
    desde.setHours(0, 0, 0, 0);
    return { desde, hasta };
  }

  rangoMes(): RangoFecha {
    const hasta = new Date();
    hasta.setHours(23, 59, 59, 999);
    const desde = new Date();
    desde.setDate(desde.getDate() - 30);
    desde.setHours(0, 0, 0, 0);
    return { desde, hasta };
  }

  // ── Reporte Taquero ──
 async generarReporteTaquero(rango: RangoFecha): Promise<ReporteTaquero> {
    const [atendidos, cancelados] = await Promise.all([
      this.historialService.obtenerEventos('turno_atendido', rango.desde, rango.hasta),
      this.historialService.obtenerEventos('turno_cancelado', rango.desde, rango.hasta)
    ]);

    const duraciones = atendidos
      .map((e) => e.duracionMin)
      .filter((d): d is number => typeof d === 'number');

    const tiempoPromedioAtencionMin = duraciones.length > 0
      ? Math.round(duraciones.reduce((a, b) => a + b, 0) / duraciones.length)
      : null;

    return {
      turnosAtendidos: atendidos.length,
      turnosCancelados: cancelados.length,
      tiempoPromedioAtencionMin
    };
  }
  // ── Reporte Restaurante ──
async generarReporteRestaurante(rango: RangoFecha, umbralSobremesaMin: number): Promise<ReporteRestaurante> {
    const [asignadas, liberadas, abandonos, clientesAsignados] = await Promise.all([
      this.historialService.obtenerEventos('mesa_asignada', rango.desde, rango.hasta),
      this.historialService.obtenerEventos('mesa_liberada', rango.desde, rango.hasta),
      this.historialService.obtenerEventos('cliente_abandono', rango.desde, rango.hasta),
      this.filaEsperaService.obtenerAsignadosEnRango(rango.desde, rango.hasta)
    ]);

    const duracionesAtencion = liberadas
      .map((e) => e.duracionMin)
      .filter((d): d is number => typeof d === 'number');

    const tiempoPromedioAtencionMin = duracionesAtencion.length > 0
      ? Math.round(duracionesAtencion.reduce((a, b) => a + b, 0) / duracionesAtencion.length)
      : null;

    const mesasConSobremesa = duracionesAtencion.filter((d) => d > umbralSobremesaMin).length;

    const tiemposEspera = clientesAsignados
      .filter((c) => c.creadoEn?.toDate && c.asignadoEn?.toDate)
      .map((c) => {
        const inicio = c.creadoEn.toDate().getTime();
        const fin = c.asignadoEn.toDate().getTime();
        return Math.round((fin - inicio) / 60000);
      });

    const tiempoPromedioEsperaMin = tiemposEspera.length > 0
      ? Math.round(tiemposEspera.reduce((a, b) => a + b, 0) / tiemposEspera.length)
      : null;

    return {
      mesasAtendidas: asignadas.length,
      clientesAbandonaron: abandonos.length,
      tiempoPromedioEsperaMin,
      tiempoPromedioAtencionMin,
      mesasConSobremesa
    };
  }
}