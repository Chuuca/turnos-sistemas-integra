import { Injectable, inject, EnvironmentInjector, runInInjectionContext } from '@angular/core';
import { Firestore, collection, addDoc, serverTimestamp, query, where, getDocs, Timestamp } from '@angular/fire/firestore';
import { TipoEventoHistorial } from '../models/historial.model';

@Injectable({ providedIn: 'root' })
export class HistorialService {
  private firestore = inject(Firestore);
  private injector = inject(EnvironmentInjector);
  private historialCol = collection(this.firestore, 'historial');

  /** Registra un evento de turno (atendido, cancelado, retrocedido) */
async registrarEvento(tipo: TipoEventoHistorial, numero: number, duracionMin?: number): Promise<void> {
    return runInInjectionContext(this.injector, async () => {
      await addDoc(this.historialCol, {
        tipo,
        numero,
        duracionMin: duracionMin ?? null,
        timestamp: serverTimestamp()
      });
    });
  }
  /** Registra un evento relacionado a mesas (asignada, liberada, abandono) */
  async registrarEventoMesa(
    tipo: 'mesa_asignada' | 'mesa_liberada' | 'cliente_abandono',
    nombre: string,
    mesa?: string,
    duracionMin?: number
  ): Promise<void> {
    return runInInjectionContext(this.injector, async () => {
      await addDoc(this.historialCol, {
        tipo,
        nombre,
        mesa: mesa ?? null,
        duracionMin: duracionMin ?? null,
        timestamp: serverTimestamp()
      });
    });
  }

  /** Cuenta eventos de un tipo dentro de un rango de fechas */
  async contarEventos(tipo: TipoEventoHistorial, desde: Date, hasta: Date): Promise<number> {
    return runInInjectionContext(this.injector, async () => {
      const q = query(
        this.historialCol,
        where('tipo', '==', tipo),
        where('timestamp', '>=', Timestamp.fromDate(desde)),
        where('timestamp', '<=', Timestamp.fromDate(hasta))
      );
      const snap = await getDocs(q);
      return snap.size;
    });
  }
  /** Trae los documentos completos de un tipo dentro de un rango de fechas */
  async obtenerEventos(tipo: TipoEventoHistorial, desde: Date, hasta: Date): Promise<any[]> {
    return runInInjectionContext(this.injector, async () => {
      const q = query(
        this.historialCol,
        where('tipo', '==', tipo),
        where('timestamp', '>=', Timestamp.fromDate(desde)),
        where('timestamp', '<=', Timestamp.fromDate(hasta))
      );
      const snap = await getDocs(q);
      return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    });
  }
}