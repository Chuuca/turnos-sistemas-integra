import { Component, OnInit, OnDestroy, inject, signal, computed, NgZone } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ConfigService } from '../../../core/services/config.service';
import { ConfigTaquero } from '../../../core/models/config.model';
import { Subscription } from 'rxjs';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-taquero-display',
  imports: [CommonModule, RouterLink],
  templateUrl: './taquero-display.html',
  styleUrl: './taquero-display.css'
})
export class TaqueroDisplay implements OnInit, OnDestroy {
  private configService = inject(ConfigService);
  private ngZone = inject(NgZone);
  private sub?: Subscription;
  private tickInterval?: ReturnType<typeof setInterval>;
  private clockInterval?: ReturnType<typeof setInterval>;

  // Datos crudos de configuracion (vienen de Firestore)
  turnoActual = signal(0);
  tiempoPorTurnoMin = signal(3);

  // Segundos restantes, manejados localmente para el countdown en vivo
  tiempoAtencionSeg = signal(0);
  proximosSeg = signal<number[]>([0, 0, 0]);

  // Reloj
  horaActual = signal('');

  // Tiempo de atencion mostrado en minutos enteros, sin segundos
  tiempoAtencionMin = computed(() => Math.ceil(this.tiempoAtencionSeg() / 60));

  // Numeros de los proximos 3 turnos
  proximosNumeros = computed(() => {
    const actual = this.turnoActual();
    return [actual + 1, actual + 2, actual + 3];
  });

  async ngOnInit() {
    // Asegura que el documento de configuracion exista
    await this.configService.inicializar();

    // Escucha cambios en tiempo real desde Firestore
    this.sub = this.configService.config$.subscribe((config) => {
      if (!config) return;
      this.aplicarConfig(config.taquero);
    });

    // Cuenta regresiva cada segundo
    this.tickInterval = setInterval(() => {
      this.ngZone.run(() => this.tick());
    }, 1000);

    // Reloj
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

  private aplicarConfig(taquero: ConfigTaquero) {
    const cambioTurno = taquero.turnoActual !== this.turnoActual();
    const cambioTiempoPorTurno = taquero.tiempoPorTurno !== this.tiempoPorTurnoMin();

    this.turnoActual.set(taquero.turnoActual);
    this.tiempoPorTurnoMin.set(taquero.tiempoPorTurno);

    // Si cambio el turno o el tiempo por turno desde el dashboard,
    // recalculamos los countdowns desde cero
    if (cambioTurno || cambioTiempoPorTurno) {
      this.recalcularProximos();
    }

    // El tiempo de atencion del turno actual tambien se sincroniza
    // cuando cambia desde el dashboard
    if (cambioTurno || this.tiempoAtencionSeg() === 0) {
      this.tiempoAtencionSeg.set(taquero.tiempoAtencionActual * 60);
    }
  }

  private recalcularProximos() {
    const base = this.tiempoPorTurnoMin();
    this.proximosSeg.set([1, 2, 3].map((mult) => mult * base * 60));
  }

  private tick() {
    if (this.tiempoAtencionSeg() > 0) {
      this.tiempoAtencionSeg.set(this.tiempoAtencionSeg() - 1);
    }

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
}