import { Component, OnInit, OnDestroy, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ConfigService } from '../../core/services/config.service';
import { AppConfig } from '../../core/models/config.model';
import { Subscription } from 'rxjs';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-configuracion',
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './configuracion.html',
  styleUrl: './configuracion.css'
})
export class Configuracion implements OnInit, OnDestroy {
  private configService = inject(ConfigService);
  private sub?: Subscription;

  config = signal<AppConfig | null>(null);
inputUmbralSobremesa = signal<number>(90);
  // Panel por Turnos
  inputTiempoPorTurno = signal<number>(0);

  // Panel por Mesa
  inputTiempoEstimadoMesa = signal<number>(0);
  inputNuevaMesa = signal<string>('');
  mesas = signal<string[]>([]);

  private cargado = false;

  ngOnInit() {
    this.sub = this.configService.config$.subscribe((config) => {
      if (!config) return;
      this.config.set(config);

      // Solo inicializamos los inputs la primera vez que llega la config,
      // para no pisar lo que el usuario esta escribiendo
      if (!this.cargado) {
        this.inputUmbralSobremesa.set(config.restaurante.umbralSobremesaMin ?? 90);
        this.inputTiempoPorTurno.set(config.taquero.tiempoPorTurno);
        this.inputTiempoEstimadoMesa.set(config.restaurante.tiempoEstimadoMesa);
        this.mesas.set([...(config.restaurante.nombresMesas ?? [])]);
        this.cargado = true;
      }
    });
  }

  ngOnDestroy() {
    this.sub?.unsubscribe();
  }

  // ── Panel por Turnos ──
  async guardarTiempoPorTurno() {
    await this.configService.actualizarTaquero({
      tiempoPorTurno: this.inputTiempoPorTurno()
    });
  }

  // ── Panel por Mesa ──
  async guardarTiempoEstimadoMesa() {
    await this.configService.actualizarRestaurante({
      tiempoEstimadoMesa: this.inputTiempoEstimadoMesa()
    });
  }
  async guardarUmbralSobremesa() {
    await this.configService.actualizarRestaurante({
      umbralSobremesaMin: this.inputUmbralSobremesa()
    });
  }

  agregarMesa() {
    const nombre = this.inputNuevaMesa().trim();
    if (!nombre) return;
    this.mesas.set([...this.mesas(), nombre]);
    this.inputNuevaMesa.set('');
  }

  eliminarMesa(index: number) {
    this.mesas.set(this.mesas().filter((_, i) => i !== index));
  }

  async guardarMesas() {
    await this.configService.actualizarRestaurante({
      nombresMesas: this.mesas()
    });
  }
  async cambiarModalidad(modalidad: 'turno' | 'mesa') {
    await this.configService.cambiarModalidad(modalidad);
  }
}