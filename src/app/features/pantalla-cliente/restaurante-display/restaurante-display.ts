import { Component, OnInit, OnDestroy, inject, signal, computed, NgZone } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FilaEsperaService } from '../../../core/services/fila-espera.service';
import { ClienteEnEspera } from '../../../core/models/fila-espera.model';
import { Subscription } from 'rxjs';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-restaurante-display',
  imports: [CommonModule, RouterLink],
  templateUrl: './restaurante-display.html',
  styleUrl: './restaurante-display.css'
})
export class RestauranteDisplay implements OnInit, OnDestroy {
  private filaEsperaService = inject(FilaEsperaService);
  private ngZone = inject(NgZone);
  private sub?: Subscription;
  private clockInterval?: ReturnType<typeof setInterval>;

  fila = signal<ClienteEnEspera[]>([]);
  horaActual = signal('');

  enAtencion = computed(() => this.fila()[0] ?? null);
  proximos = computed(() => this.fila().slice(1, 3));

  ngOnInit() {
    this.sub = this.filaEsperaService.filaActiva$.subscribe((clientes) => {
      this.fila.set(clientes);
    });

    this.clockInterval = setInterval(() => {
      this.ngZone.run(() => this.actualizarReloj());
    }, 1000);
    this.actualizarReloj();
  }

  ngOnDestroy() {
    this.sub?.unsubscribe();
    if (this.clockInterval) clearInterval(this.clockInterval);
  }

  private actualizarReloj() {
    const now = new Date();
    const h = now.getHours().toString().padStart(2, '0');
    const m = now.getMinutes().toString().padStart(2, '0');
    const s = now.getSeconds().toString().padStart(2, '0');
    this.horaActual.set(`${h}:${m}:${s}`);
  }
}