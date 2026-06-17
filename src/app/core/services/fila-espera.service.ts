import { Injectable, inject, EnvironmentInjector, runInInjectionContext } from '@angular/core';
import {
  Firestore, collection, addDoc, updateDoc, doc,
  serverTimestamp, query, where, orderBy, collectionData, getDoc, Timestamp,
  getDocs
} from '@angular/fire/firestore';
import { Observable } from 'rxjs';
import { ClienteEnEspera } from '../models/fila-espera.model';

@Injectable({ providedIn: 'root' })
export class FilaEsperaService {
  private firestore = inject(Firestore);
  private injector = inject(EnvironmentInjector);
  private filaCol = collection(this.firestore, 'filaEspera');

  filaActiva$: Observable<ClienteEnEspera[]> = runInInjectionContext(this.injector, () => {
    const q = query(
      this.filaCol,
      where('estado', '==', 'esperando'),
      orderBy('creadoEn', 'asc')
    );
    return collectionData(q, { idField: 'id' }) as Observable<ClienteEnEspera[]>;
  });

  /** Mesas actualmente ocupadas (para saber cuales estan libres) */
  mesasOcupadas$: Observable<ClienteEnEspera[]> = runInInjectionContext(this.injector, () => {
    const q = query(this.filaCol, where('estado', '==', 'asignado'));
    return collectionData(q, { idField: 'id' }) as Observable<ClienteEnEspera[]>;
  });

  async agregarCliente(nombre: string, personas: number): Promise<void> {
    return runInInjectionContext(this.injector, async () => {
      await addDoc(this.filaCol, {
        nombre,
        personas,
        estado: 'esperando',
        creadoEn: serverTimestamp()
      });
    });
  }

  /** Asigna una mesa fisica especifica al cliente */
  async asignarMesa(id: string, nombreMesa: string): Promise<void> {
    const ref = doc(this.firestore, `filaEspera/${id}`);
    return runInInjectionContext(this.injector, () =>
      updateDoc(ref, {
        estado: 'asignado',
        mesaAsignada: nombreMesa,
        asignadoEn: serverTimestamp()
      })
    );
  }

  /** Libera la mesa, devuelve los datos del cliente para calcular duracion */
  async liberarMesa(id: string): Promise<ClienteEnEspera | null> {
    return runInInjectionContext(this.injector, async () => {
      const ref = doc(this.firestore, `filaEspera/${id}`);
      const snap = await getDoc(ref);
      if (!snap.exists()) return null;

      const data = snap.data() as ClienteEnEspera;
      await updateDoc(ref, { estado: 'liberado', liberadoEn: serverTimestamp() });
      return { ...data, id };
    });
  }

  async cancelarCliente(id: string): Promise<void> {
    const ref = doc(this.firestore, `filaEspera/${id}`);
    return runInInjectionContext(this.injector, () =>
      updateDoc(ref, { estado: 'cancelado' })
    );
  }
  /** Trae clientes que ya fueron asignados o liberados dentro de un rango, para calcular tiempo de espera */
  async obtenerAsignadosEnRango(desde: Date, hasta: Date): Promise<ClienteEnEspera[]> {
    return runInInjectionContext(this.injector, async () => {
      const q = query(
        this.filaCol,
        where('asignadoEn', '>=', Timestamp.fromDate(desde)),
        where('asignadoEn', '<=', Timestamp.fromDate(hasta))
      );
      const snap = await getDocs(q);
      return snap.docs.map((d) => ({ id: d.id, ...d.data() } as ClienteEnEspera));
    });
  }
}