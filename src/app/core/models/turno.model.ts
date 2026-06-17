export type EstadoTurno = 'en_atencion' | 'en_espera' | 'atendido' | 'cancelado';

export interface Turno {
  id?: string;
  numero: number;
  estado: EstadoTurno;
  tiempoEstimado?: number; // minutos, solo aplica al turno en_atencion
  creadoEn?: any;
  iniciadoEn?: any;
  finalizadoEn?: any;
}