import { Injectable, inject, EnvironmentInjector, runInInjectionContext } from '@angular/core';
import {
  Firestore, collection, addDoc, updateDoc, doc,
  serverTimestamp, query, where, collectionData
} from '@angular/fire/firestore';
import { Observable } from 'rxjs';
import { Reservacion } from '../models/reservacion.model';

@Injectable({ providedIn: 'root' })
export class ReservacionService {
  private firestore = inject(Firestore);
  private injector = inject(EnvironmentInjector);
  private reservacionesCol = collection(this.firestore, 'reservaciones');

  /** Observable en tiempo real de reservaciones pendientes */
  pendientes$: Observable<Reservacion[]> = runInInjectionContext(this.injector, () => {
    const q = query(this.reservacionesCol, where('estado', '==', 'pendiente'));
    return collectionData(q, { idField: 'id' }) as Observable<Reservacion[]>;
  });

  /** Crea una nueva reservacion */
  async agregarReservacion(nombre: string, personas: number, fechaHora: string): Promise<void> {
    return runInInjectionContext(this.injector, async () => {
      await addDoc(this.reservacionesCol, {
        nombre,
        personas,
        fechaHora,
        estado: 'pendiente',
        creadoEn: serverTimestamp()
      });
    });
  }

  /** Marca la reservacion como incorporada (ya se paso a la fila de espera) */
  async marcarIncorporada(id: string): Promise<void> {
    const ref = doc(this.firestore, `reservaciones/${id}`);
    return runInInjectionContext(this.injector, () =>
      updateDoc(ref, { estado: 'incorporada' })
    );
  }

  /** Cancela una reservacion */
  async cancelarReservacion(id: string): Promise<void> {
    const ref = doc(this.firestore, `reservaciones/${id}`);
    return runInInjectionContext(this.injector, () =>
      updateDoc(ref, { estado: 'cancelada' })
    );
  }
}