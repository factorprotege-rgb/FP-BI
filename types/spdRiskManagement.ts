import { RiskData, CalculationResult } from '../types';

export type DemoProfileRole = 
  | 'spd_solicitante' 
  | 'carabineros_jefatura' 
  | 'carabinero_evaluador' 
  | 'spd_resolutora';

export interface DemoProfile {
  id: DemoProfileRole;
  nombre: string;
  cargo: string;
  institucion: 'Subsecretaría de Prevención del Delito' | 'Carabineros de Chile';
  unidad: string;
  email: string;
  avatarIcon: string;
  descripcionRol: string;
}

export type EstadoExpediente =
  | 'solicitud_borrador'
  | 'solicitud_despachada'
  | 'asignada_unidad'
  | 'en_levantamiento'
  | 'informe_emitido'
  | 'informe_devuelto'
  | 'informe_visado'
  | 'oficio_conductor_despachado'
  | 'en_analisis_spd'
  | 'resolucion_borrador'
  | 'resolucion_emitida'
  | 'notificado_cerrado';

export type EtapaCaso =
  | 'Solicitud SPD'
  | 'Derivación y Asignación'
  | 'Levantamiento en Terreno'
  | 'Visación de Informe'
  | 'Respuesta Carabineros'
  | 'Resolución Exenta SPD'
  | 'Notificación y Cierre';

export interface OficioSolicitud {
  numero: string; // ej. OF-SPD-2026-0184
  fechaDespacho?: string;
  destinatario: string;
  materia: string;
  cuerpo: string;
  despachado: boolean;
  despachadoPor?: string;
  despachadoAt?: number;
}

export interface AsignacionFuncionario {
  unidad: string;
  carabineroNombre: string;
  carabineroGrado: string;
  carabineroPlaca: string;
  jefaturaNombre: string;
  jefaturaGrado: string;
  jefaturaCargo: string;
  instrucciones: string;
  fecha: number;
  asignadoPor: string;
}

export interface FactorEvaluado {
  factorId: string;
  factorNombre: string;
  valor: any;
  puntaje: number;
  ponderacion: number;
  contribucion: number;
  observacion: string;
}

export interface InformeTecnicoTerreno {
  numero: string; // IT-CARAB-2026-0341
  fechaEmision?: string;
  evaluadorNombre: string;
  evaluadorGrado: string;
  evaluadorPlaca: string;
  unidad: string;
  factoresEvaluados: FactorEvaluado[];
  puntajeTotal: number;
  nivelRiesgo: 'Bajo' | 'Medio' | 'Alto' | 'Crítico';
  resumenHallazgos: string;
  medidasSugeridas: string[];
  antecedentesPendientes: string[];
  estadoVisacion: 'pendiente' | 'visado' | 'devuelto';
  motivoDevolucion?: string;
  fechaDevolucion?: string;
  devueltoPor?: string;
  visadoPor?: string;
  fechaVisacion?: string;
  versionInmutable?: {
    fecha: number;
    puntaje: number;
    clasificacion: string;
    hashSnapshot: string;
    snapshotMatriz: any;
  };
}

export interface OficioConductor {
  numero: string; // OF-CARAB-2026-0592
  fechaDespacho?: string;
  emisor: string;
  destinatario: string;
  referencia: string;
  sintesisTecnica: string;
  anexos: string[];
  despachado: boolean;
  despachadoAt?: number;
  despachadoPor?: string;
  recepcionadoSPD: boolean;
  recepcionadoAt?: number;
  recepcionadoPor?: string;
}

export interface AclaracionExpediente {
  id: string;
  fecha: number;
  solicitante: string;
  pregunta: string;
  destinatario: string;
  respuesta?: string;
  fechaRespuesta?: number;
  respondidoPor?: string;
}

export interface ProyectoResolucionExenta {
  numero?: string; // RES-EX-2026-1490
  fechaEmision?: string;
  estado: 'borrador' | 'en_revision' | 'aprobada' | 'emitida';
  vistos: string[];
  considerandos: string[];
  resultadoTecnicoMatriz: {
    puntaje: number;
    clasificacion: string;
  };
  nivelRiesgoAutoridad: 'Bajo' | 'Medio' | 'Alto' | 'Crítico';
  calidadEntidadObligada: boolean;
  fundamentacionAutoridad: string;
  justificacionDiferenciaTecnica?: string;
  medidasObligatorias: string[];
  plazoCumplimientoDias: number;
  aprobadoPor?: string;
  fechaAprobacion?: string;
  emitidoPor?: string;
  fechaEmisionOficial?: string;
}

export interface NotificacionOficial {
  destinatario: string;
  medio: 'Correo Electrónico Certificado (Ley 19.880)' | 'Carta Certificada' | 'Notificación Personal por Ministro de Fe';
  fechaNotificacion?: string;
  constanciaNumero?: string;
  observaciones?: string;
  notificado: boolean;
  notificadoPor?: string;
}

export interface MovimientoHistorial {
  id: string;
  fecha: number;
  accion: string;
  usuario: string;
  rol: string;
  detalle: string;
  icono?: string;
}

export interface ExpedienteAdministrativo {
  id: string;
  folio: string; // EXP-2026-0042
  fechaCreacion: number;
  estado: EstadoExpediente;
  etapaActual: EtapaCaso;
  responsableActual: {
    rol: string;
    nombre: string;
    unidad: string;
    accionPendiente: string;
  };

  // Identificación Entidad Jurídica vs Instalación
  entidad: string; // Razón Social de la empresa
  rut: string; // RUT de la empresa
  instalacion: string; // Nombre del establecimiento específico
  tipoInstalacion: string;
  direccion: string;
  comuna: string;
  region: string;
  representanteLegal: string;
  contactoEmail: string;

  // Solicitud SPD
  motivo: string;
  unidadSolicitanteSPD: string;
  responsableSPD: string;
  correoContactoSPD: string;
  antecedentesAdjuntos: string[];
  oficioSolicitud: OficioSolicitud;

  // Derivación y Asignación de Carabineros
  unidadDestinataria: string;
  unidadDerivada?: string;
  jefaturaRevisora?: {
    nombre: string;
    grado: string;
    cargo: string;
  };
  carabineroAsignado?: {
    nombre: string;
    grado: string;
    placa: string;
    dotacion: string;
  };
  instruccionesAsignacion?: string;
  fechaAsignacion?: number;
  asignadoPor?: string;
  historialAsignaciones: Array<{
    fecha: number;
    unidad: string;
    funcionario: string;
    asignadoPor: string;
    instrucciones: string;
  }>;

  // Matriz de Factores de Riesgo Res. Ex. 1820 vinculada
  matrizData: RiskData;
  matrizResult?: CalculationResult;
  auditIdVinculado?: string;
  fechaLevantamiento?: string;
  observacionesTerreno?: string;
  antecedentesPendientes?: string[];

  // Informe Técnico de Terreno y Visación
  informeTecnico?: InformeTecnicoTerreno;

  // Oficio Conductor de Carabineros a SPD
  oficioConductor?: OficioConductor;

  // Aclaraciones
  aclaraciones: AclaracionExpediente[];

  // Resolución Exenta SPD
  resolucionExenta?: ProyectoResolucionExenta;

  // Notificación y Cierre
  notificacion?: NotificacionOficial;
  expedienteCerrado: boolean;
  fechaCierre?: number;
  cerradoPor?: string;

  // Auditoría cronológica
  historial: MovimientoHistorial[];
}
