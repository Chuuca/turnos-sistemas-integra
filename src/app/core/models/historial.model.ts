export type TipoEventoHistorial =
  | 'turno_atendido'
  | 'turno_cancelado'
  | 'turno_retrocedido'
  | 'mesa_asignada'
  | 'mesa_liberada'
  | 'cliente_abandono';

export interface EventoHistorial {
  id?: string;
  tipo: TipoEventoHistorial;
  numero?: number;
  nombre?: string;
  mesa?: string;
  duracionMin?: number;
  timestamp: any;
}