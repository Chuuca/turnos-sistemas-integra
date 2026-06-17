import { Injectable, inject, EnvironmentInjector, runInInjectionContext } from '@angular/core';
import { Firestore, doc, docData, setDoc, updateDoc, getDoc } from '@angular/fire/firestore';
import { Observable } from 'rxjs';
import { AppConfig, ConfigRestaurante, ConfigTaquero } from '../models/config.model';

const CONFIG_PATH = 'config/general';

@Injectable({ providedIn: 'root' })
export class ConfigService {
  private firestore = inject(Firestore);
  private injector = inject(EnvironmentInjector);
  private configRef = doc(this.firestore, CONFIG_PATH);

  /** Observable en tiempo real del documento de configuracion */
  config$: Observable<AppConfig | undefined> = docData(this.configRef) as Observable<AppConfig | undefined>;

  /** Crea el documento de configuracion con valores por defecto, SOLO si no existe aun */
  async inicializar(): Promise<void> {
    return runInInjectionContext(this.injector, async () => {
      const snap = await getDoc(this.configRef);
      if (snap.exists()) {
        return; // ya existe, no tocar nada para no pisar la modalidad/config actual
      }

      const configPorDefecto: AppConfig = {
        modalidad: 'turno',
        taquero: {
          turnoActual: 1,
          tiempoAtencionActual: 3,
          tiempoPorTurno: 3
        },
        restaurante: {
          tiempoEstimadoMesa: 15,
          nombresMesas: [],
          umbralSobremesaMin: 90
        },
        logo: 'Sistemas Integra'
      };

      await setDoc(this.configRef, configPorDefecto);
    });
  }

  /** Actualiza campos del bloque taquero (usa notacion de punto para Firestore) */
  async actualizarTaquero(cambios: Partial<ConfigTaquero>): Promise<void> {
    const updates: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(cambios)) {
      updates[`taquero.${key}`] = value;
    }

    return runInInjectionContext(this.injector, () =>
      updateDoc(this.configRef, updates)
    );
  }

  /** Cambia la modalidad activa: 'turno' | 'mesa' */
  async cambiarModalidad(modalidad: 'turno' | 'mesa'): Promise<void> {
    return runInInjectionContext(this.injector, () =>
      updateDoc(this.configRef, { modalidad })
    );
  }

  /** Avanza o retrocede el turno actual, reseteando el tiempo de atencion al valor base */
  async moverTurno(delta: number, config: AppConfig): Promise<void> {
    const nuevoTurno = Math.max(1, config.taquero.turnoActual + delta);

    return runInInjectionContext(this.injector, () =>
      updateDoc(this.configRef, {
        'taquero.turnoActual': nuevoTurno,
        'taquero.tiempoAtencionActual': config.taquero.tiempoPorTurno,
        'taquero.inicioAtencionTimestamp': Date.now()
      })
    );
  }

  /** Arranca la cola en un numero de turno especifico */
  async arrancarEnTurno(numero: number, config: AppConfig): Promise<void> {
    return runInInjectionContext(this.injector, () =>
      updateDoc(this.configRef, {
        'taquero.turnoActual': Math.max(1, numero),
        'taquero.tiempoAtencionActual': config.taquero.tiempoPorTurno,
        'taquero.inicioAtencionTimestamp': Date.now()
      })
    );
  }

  /** Actualiza campos del bloque restaurante (usa notacion de punto para Firestore) */
  async actualizarRestaurante(cambios: Partial<ConfigRestaurante>): Promise<void> {
    const updates: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(cambios)) {
      updates[`restaurante.${key}`] = value;
    }

    return runInInjectionContext(this.injector, () =>
      updateDoc(this.configRef, updates)
    );
  }
}