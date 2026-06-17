import { Component, OnInit, OnDestroy, inject, signal, NgZone } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ConfigService } from '../../../core/services/config.service';
import { HistorialService } from '../../../core/services/historial.service';
import { AppConfig } from '../../../core/models/config.model';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-taquero-dashboard',
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './taquero-dashboard.html',
  styleUrl: './taquero-dashboard.css'
})
export class TaqueroDashboard implements OnInit, OnDestroy {
  private configService = inject(ConfigService);
  private historialService = inject(HistorialService);
  private ngZone = inject(NgZone);
  private sub?: Subscription;
  private tickInterval?: ReturnType<typeof setInterval>;
  private clockInterval?: ReturnType<typeof setInterval>;

  config = signal<AppConfig | null>(null);

  // Reloj
  horaActual = signal('');

  // Countdown de proximos turnos (segundos restantes)
  proximosSeg = signal<number[]>([0, 0, 0]);
  private turnoAnterior = -1;
  private tiempoPorTurnoAnterior = -1;

  // Campos editables (valores locales antes de "Guardar")
  inputTiempoAtencion = signal<number>(0);
  inputTiempoPorTurno = signal<number>(0);
  inputArrancarEn = signal<number>(0);

  ngOnInit() {
    this.sub = this.configService.config$.subscribe((config) => {
      if (!config) return;
      this.config.set(config);

      // Solo inicializamos los inputs la primera vez que llega la config
      if (this.inputTiempoAtencion() === 0) {
        this.inputTiempoAtencion.set(config.taquero.tiempoAtencionActual);
        this.inputTiempoPorTurno.set(config.taquero.tiempoPorTurno);
        this.inputArrancarEn.set(config.taquero.turnoActual);
      }

      // Recalcula los countdowns si cambio el turno o el tiempo por turno
      const cambioTurno = config.taquero.turnoActual !== this.turnoAnterior;
      const cambioTiempoPorTurno = config.taquero.tiempoPorTurno !== this.tiempoPorTurnoAnterior;

      if (cambioTurno || cambioTiempoPorTurno) {
        this.recalcularProximos(config.taquero.tiempoPorTurno);
        this.turnoAnterior = config.taquero.turnoActual;
        this.tiempoPorTurnoAnterior = config.taquero.tiempoPorTurno;
      }
    });

    this.tickInterval = setInterval(() => {
      this.ngZone.run(() => this.tick());
    }, 1000);

    this.clockInterval = setInterval(() => {
      this.ngZone.run(() => this.actualizarReloj());
    }, 1000);
    this.actualizarReloj();
  }

  ngOnDestroy() {
    this.sub?.unsubscribe();
    if (this.tickInterval) clearInterval(this.tickInterval);
    if (this.clockInterval) clearInterval(this.clockInterval);
  }

  private recalcularProximos(tiempoPorTurnoMin: number) {
    this.proximosSeg.set([1, 2, 3].map((mult) => mult * tiempoPorTurnoMin * 60));
  }

  private tick() {
    this.proximosSeg.set(
      this.proximosSeg().map((seg) => (seg > 0 ? seg - 1 : 0))
    );
  }

  private actualizarReloj() {
    const now = new Date();
    const h = now.getHours().toString().padStart(2, '0');
    const m = now.getMinutes().toString().padStart(2, '0');
    const s = now.getSeconds().toString().padStart(2, '0');
    this.horaActual.set(`${h}:${m}:${s}`);
  }

  formatMMSS(seg: number): string {
    const m = Math.floor(seg / 60);
    const s = seg % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  }

  proximosNumeros(): number[] {
    const actual = this.config()?.taquero.turnoActual ?? 0;
    return [actual + 1, actual + 2, actual + 3];
  }

async avanzarTurno() {
    const config = this.config();
    if (!config) return;

    const inicio = config.taquero.inicioAtencionTimestamp;
    const duracionMin = inicio ? Math.round((Date.now() - inicio) / 60000) : undefined;

    await this.historialService.registrarEvento('turno_atendido', config.taquero.turnoActual, duracionMin);
    await this.configService.moverTurno(1, config);
  }
  async retrocederTurno() {
    const config = this.config();
    if (!config) return;
    await this.historialService.registrarEvento('turno_retrocedido', config.taquero.turnoActual);
    await this.configService.moverTurno(-1, config);
  }

  async cancelarTurno() {
    const config = this.config();
    if (!config) return;
    await this.historialService.registrarEvento('turno_cancelado', config.taquero.turnoActual);
    await this.configService.moverTurno(1, config);
  }

  async guardarTiempoAtencion() {
    await this.configService.actualizarTaquero({
      tiempoAtencionActual: this.inputTiempoAtencion()
    });
  }

  async guardarTiempoPorTurno() {
    await this.configService.actualizarTaquero({
      tiempoPorTurno: this.inputTiempoPorTurno()
    });
  }

  async arrancarEnTurno() {
    const config = this.config();
    if (!config) return;
    await this.configService.arrancarEnTurno(this.inputArrancarEn(), config);
  }
}