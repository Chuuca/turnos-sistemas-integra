import { Component, OnInit, OnDestroy, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { FilaEsperaService } from '../../../core/services/fila-espera.service';
import { ClienteEnEspera } from '../../../core/models/fila-espera.model';
import { Subscription } from 'rxjs';
import { ReservacionService } from '../../../core/services/reservacion.service';
import { Reservacion } from '../../../core/models/reservacion.model';
import { HistorialService } from '../../../core/services/historial.service';
import { ConfigService } from '../../../core/services/config.service';

@Component({
  selector: 'app-restaurante-dashboard',
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './restaurante-dashboard.html',
  styleUrl: './restaurante-dashboard.css'
})
export class RestauranteDashboard implements OnInit, OnDestroy {
  private filaEsperaService = inject(FilaEsperaService);
  private sub?: Subscription;
  private reservacionService = inject(ReservacionService);
  private subReservaciones?: Subscription;
  private historialService = inject(HistorialService);
  private configService = inject(ConfigService);

  mesasDisponibles = signal<string[]>([]);
  mesasOcupadas = signal<ClienteEnEspera[]>([]);
  private subConfig?: Subscription;
  private subMesasOcupadas?: Subscription;

  // Para el selector de mesa al asignar
  clienteParaAsignar = signal<ClienteEnEspera | null>(null);
  mesaSeleccionada = signal<string>('');

  reservaciones = signal<Reservacion[]>([]);

  // Formulario para agregar reservacion
  inputResNombre = signal('');
  inputResPersonas = signal<number>(2);
  inputResHora = signal('');

  fila = signal<ClienteEnEspera[]>([]);

  // Formulario para agregar
  inputNombre = signal('');
  inputPersonas = signal<number>(2);

  ngOnInit() {
    this.sub = this.filaEsperaService.filaActiva$.subscribe((clientes) => {
      this.fila.set(clientes);
    });

    this.subReservaciones = this.reservacionService.pendientes$.subscribe((reservaciones) => {
      this.reservaciones.set(reservaciones);
    });

    this.subConfig = this.configService.config$.subscribe((config) => {
      if (config) this.mesasDisponibles.set(config.restaurante.nombresMesas ?? []);
    });

    this.subMesasOcupadas = this.filaEsperaService.mesasOcupadas$.subscribe((ocupadas) => {
      this.mesasOcupadas.set(ocupadas);
    });
  }

  ngOnDestroy() {
    this.sub?.unsubscribe();
    this.subReservaciones?.unsubscribe();
    this.subConfig?.unsubscribe();
    this.subMesasOcupadas?.unsubscribe();
  }

  async agregarCliente() {
    const nombre = this.inputNombre().trim();
    if (!nombre) return;
    await this.filaEsperaService.agregarCliente(nombre, this.inputPersonas());
    this.inputNombre.set('');
    this.inputPersonas.set(2);
  }

  /** Lista de nombres de mesa que NO estan ocupadas actualmente */
  mesasLibres(): string[] {
    const ocupadasNombres = this.mesasOcupadas().map((c) => c.mesaAsignada);
    return this.mesasDisponibles().filter((m) => !ocupadasNombres.includes(m));
  }

  abrirSelectorMesa(cliente: ClienteEnEspera) {
    this.clienteParaAsignar.set(cliente);
    this.mesaSeleccionada.set('');
  }

  cerrarSelectorMesa() {
    this.clienteParaAsignar.set(null);
  }

  async confirmarAsignacion() {
    const cliente = this.clienteParaAsignar();
    const mesa = this.mesaSeleccionada();
    if (!cliente?.id || !mesa) return;

    await this.filaEsperaService.asignarMesa(cliente.id, mesa);
    await this.historialService.registrarEventoMesa('mesa_asignada', cliente.nombre, mesa);
    this.clienteParaAsignar.set(null);
  }

  /** Libera una mesa ocupada y registra el tiempo de atencion */
  async liberarMesa(cliente: ClienteEnEspera) {
    if (!cliente.id) return;
    const liberado = await this.filaEsperaService.liberarMesa(cliente.id);
    if (!liberado) return;

    let duracionMin: number | undefined;
    if (liberado.asignadoEn?.toDate) {
      const inicio = liberado.asignadoEn.toDate();
      duracionMin = Math.round((Date.now() - inicio.getTime()) / 60000);
    }

    await this.historialService.registrarEventoMesa(
      'mesa_liberada',
      liberado.nombre,
      liberado.mesaAsignada,
      duracionMin
    );
  }

  async cancelarCliente(id: string | undefined) {
    if (!id) return;
    const cliente = this.fila().find((c) => c.id === id);
    await this.filaEsperaService.cancelarCliente(id);
    if (cliente) {
      await this.historialService.registrarEventoMesa('cliente_abandono', cliente.nombre);
    }
  }

  async agregarReservacion() {
    const nombre = this.inputResNombre().trim();
    const hora = this.inputResHora().trim();
    if (!nombre || !hora) return;
    await this.reservacionService.agregarReservacion(nombre, this.inputResPersonas(), hora);
    this.inputResNombre.set('');
    this.inputResPersonas.set(2);
    this.inputResHora.set('');
  }

  /** Pasa la reservacion a la fila de espera y la marca como incorporada */
  async pasarAFila(reservacion: Reservacion) {
    if (!reservacion.id) return;
    await this.filaEsperaService.agregarCliente(reservacion.nombre, reservacion.personas);
    await this.reservacionService.marcarIncorporada(reservacion.id);
  }

  async cancelarReservacion(id: string | undefined) {
    if (!id) return;
    await this.reservacionService.cancelarReservacion(id);
  }
}