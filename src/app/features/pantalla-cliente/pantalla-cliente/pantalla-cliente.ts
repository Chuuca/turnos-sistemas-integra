import { Component, OnInit, OnDestroy, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ConfigService } from '../../../core/services/config.service';
import { TaqueroDisplay } from '../taquero-display/taquero-display';
import { RestauranteDisplay } from '../restaurante-display/restaurante-display';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-pantalla-cliente',
  imports: [CommonModule, TaqueroDisplay, RestauranteDisplay],
  templateUrl: './pantalla-cliente.html',
  styleUrl: './pantalla-cliente.css'
})
export class PantallaCliente implements OnInit, OnDestroy {
  private configService = inject(ConfigService);
  private sub?: Subscription;

  modalidad = signal<'turno' | 'mesa' | null>(null);

  async ngOnInit() {
    await this.configService.inicializar();
    this.sub = this.configService.config$.subscribe((config) => {
      if (config) this.modalidad.set(config.modalidad);
    });
  }

  ngOnDestroy() {
    this.sub?.unsubscribe();
  }
}