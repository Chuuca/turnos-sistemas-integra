export type EstadoFilaEspera = 'esperando' | 'asignado' | 'cancelado' | 'liberado';

export interface ClienteEnEspera {
  id?: string;
  nombre: string;
  personas: number;
  estado: EstadoFilaEspera;
  mesaAsignada?: string;  // nombre de la mesa fisica, ej. "Mesa 3"
  creadoEn?: any;
  asignadoEn?: any;
  liberadoEn?: any;       // cuando se libera la mesa
}