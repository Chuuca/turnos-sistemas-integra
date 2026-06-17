import { Component, OnInit, OnDestroy, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ConfigService } from '../../../core/services/config.service';
import { TaqueroDashboard } from '../taquero-dashboard/taquero-dashboard';
import { RestauranteDashboard } from '../restaurante-dashboard/restaurante-dashboard';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-dashboard',
  imports: [CommonModule, TaqueroDashboard, RestauranteDashboard],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css'
})
export class Dashboard implements OnInit, OnDestroy {
  private configService = inject(ConfigService);
  private sub?: Subscription;

  modalidad = signal<'turno' | 'mesa' | null>(null);

  ngOnInit() {
    this.sub = this.configService.config$.subscribe((config) => {
      if (config) this.modalidad.set(config.modalidad);
    });
  }

  ngOnDestroy() {
    this.sub?.unsubscribe();
  }
}