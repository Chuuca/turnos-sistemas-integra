export interface ConfigTaquero {
  turnoActual: number;
  tiempoAtencionActual: number;
  tiempoPorTurno: number;
  inicioAtencionTimestamp?: number; // epoch ms, momento en que el turno actual comenzo
}

export interface ConfigRestaurante {
  tiempoEstimadoMesa: number;
  nombresMesas: string[];
  umbralSobremesaMin: number;  // minutos, default 90 (1:30 hrs)
}

export interface AppConfig {
  modalidad: 'turno' | 'mesa';
  taquero: ConfigTaquero;
  restaurante: ConfigRestaurante;
  logo: string;
}