export type EstadoReservacion = 'pendiente' | 'incorporada' | 'cancelada';

export interface Reservacion {
  id?: string;
  nombre: string;
  personas: number;
  fechaHora: string; // formato simple "HH:mm" o texto libre, ej. "8:00 PM"
  estado: EstadoReservacion;
  creadoEn?: any;
}