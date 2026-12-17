import { 
  ExpedienteAdministrativo, 
  DemoProfile, 
  DemoProfileRole, 
  EstadoExpediente,
  FactorEvaluado
} from '../types/spdRiskManagement';
import { RiskData, CalculationResult } from '../types';
import { calculateScore, calculateDS209Risk, generateDS209Measures } from '../utils';
import { INDICATORS, WEIGHTS } from '../constants';

const STORAGE_KEY = 'fp_spd_expedientes_v2';

export const DEMO_PROFILES: Record<DemoProfileRole, DemoProfile> = {
  spd_solicitante: {
    id: 'spd_solicitante',
    nombre: 'Felipe Morales Bravo',
    cargo: 'Analista de Fiscalización de Seguridad Privada',
    institucion: 'Subsecretaría de Prevención del Delito',
    unidad: 'División de Seguridad Privada - Depto. Entidades Obligadas',
    email: 'fmorales@prevenciondeldelito.gov.cl',
    avatarIcon: '🏛️',
    descripcionRol: 'Genera solicitudes de evaluación, redacta borradores de oficios y despacha a Carabineros.'
  },
  carabineros_jefatura: {
    id: 'carabineros_jefatura',
    nombre: 'Rodrigo Fuenzalida Cisternas',
    cargo: 'Jefe de Departamento (Coronel)',
    institucion: 'Carabineros de Chile',
    unidad: 'Departamento de Seguridad Privada',
    email: 'rodrigo.fuenzalida@carabineros.cl',
    avatarIcon: '👮‍♂️',
    descripcionRol: 'Recibe solicitudes de la SPD, deriva a unidades territoriales, asigna evaluadores y visa informes de terreno.'
  },
  carabinero_evaluador: {
    id: 'carabinero_evaluador',
    nombre: 'Carlos Morales Tapia',
    cargo: 'Inspector Técnico de Terreno (Suboficial Mayor)',
    institucion: 'Carabineros de Chile',
    unidad: '26ª Comisaría Pudahuel (Prefectura Occidente)',
    email: 'carlos.morales.t@carabineros.cl',
    avatarIcon: '🔍',
    descripcionRol: 'Aplica la Matriz de Factores de Riesgo (Res. Ex. 1820) en terreno, elabora informe y remite a visación.'
  },
  spd_resolutora: {
    id: 'spd_resolutora',
    nombre: 'Paulina Soto Bustos',
    cargo: 'Jefa de División / Autoridad Resolutora (Dra.)',
    institucion: 'Subsecretaría de Prevención del Delito',
    unidad: 'División Jurídica y de Seguridad Privada (SPD)',
    email: 'paulina.soto@prevenciondeldelito.gov.cl',
    avatarIcon: '⚖️',
    descripcionRol: 'Revisa antecedentes consolidados, solicita aclaraciones, prepara y emite resoluciones exentas y notifica.'
  }
};

export const UNIDADES_CARABINEROS = [
  'Departamento de Seguridad Privada (OS10)',
  'Prefectura Santiago Occidente - 26ª Comisaría Pudahuel',
  'Prefectura Santiago Occidente - 23ª Comisaría Talagante',
  'Prefectura Santiago Norte - 59ª Comisaría Lampa',
  'Prefectura Santiago Norte - 8ª Comisaría Colina',
  'Prefectura Santiago Oriente - 47ª Comisaría Los Dominicos',
  'Prefectura Santiago Central - 1ª Comisaría Santiago',
  'Prefectura Santiago Central - 3ª Comisaría Santiago',
  'Prefectura Santiago Sur - 14ª Comisaría San Bernardo',
  'Prefectura Santiago Sur - 39ª Comisaría El Bosque'
];

export const FUNCIONARIOS_DISPONIBLES = [
  { nombre: 'Carlos Morales Tapia', grado: 'Suboficial Mayor', placa: '84.192', dotacion: '26ª Comisaría Pudahuel' },
  { nombre: 'Andrea Valenzuela Riquelme', grado: 'Sargento 1°', placa: '92.510', dotacion: 'Departamento de Seguridad Privada' },
  { nombre: 'Ignacio Sepúlveda Castro', grado: 'Capitán', placa: '67.432', dotacion: 'Prefectura Santiago Occidente' },
  { nombre: 'Marco Antonio Lagos Baeza', grado: 'Teniente', placa: '78.114', dotacion: '14ª Comisaría San Bernardo' }
];

export const JEFATURAS_DISPONIBLES = [
  { nombre: 'Rodrigo Fuenzalida Cisternas', grado: 'Coronel', cargo: 'Jefe Depto. Seguridad Privada' },
  { nombre: 'Mauricio Candia Bravo', grado: 'Teniente Coronel', cargo: 'Subprefecto de los Servicios Santiago Occidente' },
  { nombre: 'Claudia Carrasco Ortiz', grado: 'Mayor', cargo: 'Comisario 26ª Comisaría Pudahuel' }
];

export const buildInitialMatrizData = (entidad: string, instalacion: string, direccion: string, comuna: string): RiskData => {
  return {
    entidad,
    rut: '76.432.198-5',
    tipoEntidad: 'Centro de Distribución',
    giro: 'Centro de Distribución y Almacenaje de Alto Valor',
    direccion,
    comuna,
    region: 'Región Metropolitana de Santiago',
    coords: '-33.3921,-70.7812',
    evidencias: '',
    notas: 'Evaluación técnica inicial en el marco de la Ley N° 21.659.',
    superficieTerreno: 28500,
    superficieConstruida: 14200,
    trabajadores: 185,
    afluenciaDiaria: 350,
    horarioFuncionamiento: 'Operación Continua 24/7 (Turnos Rotativos)',
    valorActivos: 18500000000, // 18.500 Millones CLP
    flujoEfectivo: 45000000,    // 45 Millones CLP
    medidasExistentes: 'CCTV perimetral con 42 cámaras, 4 guardias por turno (acreditados), barreras de acceso vehicular automatizadas.',
    representanteLegal: 'Andrés Valenzuela M.',
    auditorName: 'Suboficial Mayor Carlos Morales T. - Inspector Técnico de Terreno',

    // Factores de Res. Ex. 1820 pre-evaluados para el Centro de Distribución Lo Boza
    delitosFrecuentes: 'Robo en lugar no habitado, Robo de camiones en ruta de acceso, Receptación',
    victimizacion: 6,
    coberturaPolicial: 6, // 15 a 30 min tiempo de respuesta
    patrullajeMunicipal: 5,
    vulnerabilidad: 7,
    rutasEscape: 'Av. Américo Vespucio Norte, Costanera Norte, Ruta 68 inmediata',
    activos: 9, // Activos sobre 10.000 Millones CLP
    personas: 6,
    transacciones: 7,
    horario: 8, // Operación 24/7 y nocturna
    impacto: 8, // Cadena logística y abastecimiento de retail
    complejidad: 7,
    montoCustodiado: 500000000,
    
    // Dimensiones DS 209
    controlAccesos: 'Control biométrico peatonal, control de patentes y torniquetes.',
    cierrePerimetral: 'Malla Acmafor 3D con concertina doble superior en perímetro norte y poniente.',
    puntosCiegos: 'Zona oriente de descarga de pallets presenta escasa iluminación rasante.',
    sistemasPrevAlarma: 'Alarma perimetral conectada a central Alpha Seguridad.',
    guardias: 4,
    guardiasOS10: 'SI',
    capacitacionSeguridad: 'SI',
    protocoloEmergencia: 'SI',
    vulnerabilidadPhotos: {},
    actionPlan: [],

    observations: {
      delitosFrecuentes: 'Sector industrial Lo Boza con reiterados intentos de sustracción de carga tecnológica.',
      activos: 'Bodega de almacenamiento de electrónica de consumo y telefonía de alta gama.',
      horario: 'Flujo constante de camiones de alto tonelaje en horario nocturno y de madrugada.',
      rutasEscape: 'Salida directa a nudo vial de Autopista Vespucio Norte y Costanera Norte a menos de 400 metros.'
    },
    evidenceRefs: {
      delitosFrecuentes: 'Estadísticas STOP Carabineros 26ª Comisaría Pudahuel 2025-2026',
      activos: 'Pólizas de seguro de carga y manifiestos aduaneros de bodega central',
      horario: 'Directiva de funcionamiento de turnos y bitácora de portería'
    }
  };
};

const createInitialDemoExpedientes = (): ExpedienteAdministrativo[] => {
  const primaryMatrizData = buildInitialMatrizData(
    'Logística y Distribución Austral S.A.',
    'Centro de Distribución Lo Boza - Bodega Central',
    'Av. Américo Vespucio Norte 1900, Galpón 4',
    'Pudahuel'
  );
  const primaryMatrizResult = calculateScore(primaryMatrizData);

  const primaryCase: ExpedienteAdministrativo = {
    id: 'exp-2026-0089',
    folio: 'EXP-2026-0089',
    fechaCreacion: Date.now() - 3600 * 1000 * 24 * 5, // Hace 5 días
    estado: 'solicitud_despachada',
    etapaActual: 'Derivación y Asignación',
    responsableActual: {
      rol: 'Jefatura de Carabineros',
      nombre: 'Coronel Rodrigo Fuenzalida C.',
      unidad: 'Departamento de Seguridad Privada',
      accionPendiente: 'Derivar expediente a Comisaría territorial y asignar Carabinero Evaluador.'
    },

    entidad: 'Logística y Distribución Austral S.A.',
    rut: '76.432.198-5',
    instalacion: 'Centro de Distribución Lo Boza - Bodega Central',
    tipoInstalacion: 'Centro de Distribución y Almacenaje de Alto Valor',
    direccion: 'Av. Américo Vespucio Norte 1900, Galpón 4',
    comuna: 'Pudahuel',
    region: 'Región Metropolitana de Santiago',
    representanteLegal: 'Andrés Valenzuela M.',
    contactoEmail: 'seguridad@logisticaaustral.cl',

    motivo: 'Evaluación técnica de oficio conforme al Art. 3 de la Ley N° 21.659 sobre Seguridad Privada, por almacenamiento masivo de bienes tecnológicos de alta transabilidad, valor de inventario superior a 500.000 UF y emplazamiento en nodo crítico de transporte intermodal.',
    unidadSolicitanteSPD: 'División de Seguridad Privada - Depto. Entidades Obligadas (SPD)',
    responsableSPD: 'Felipe Morales Bravo',
    correoContactoSPD: 'fmorales@prevenciondeldelito.gov.cl',
    antecedentesAdjuntos: [
      'Plano perimetral y memoria descriptiva del centro logístico (PDF)',
      'Certificado de vigencia de persona jurídica y poderes de representación',
      'Informe preliminar de afluencia de transporte de carga pesada',
      'Declaración jurada de valor de inventario en bodega'
    ],
    oficioSolicitud: {
      numero: 'OF-SPD-2026-0184',
      fechaDespacho: new Date(Date.now() - 3600 * 1000 * 24 * 4).toLocaleDateString('es-CL'),
      destinatario: 'Jefe del Departamento de Seguridad Privada de Carabineros de Chile',
      materia: 'Solicita levantamiento y aplicación de Matriz de Factores de Riesgo (Res. Ex. N° 1.820 SPD) a instalación que indica',
      cuerpo: 'Por medio del presente, en el marco de las atribuciones conferidas por la Ley N° 21.659 de Seguridad Privada, solicito a usted disponer la concurrencia de personal especializado para la aplicación de la Matriz de Factores de Riesgo aprobada por Resolución Exenta N° 1.820 de esta Subsecretaría, al establecimiento denominado "Centro de Distribución Lo Boza - Bodega Central", perteneciente a la empresa Logística y Distribución Austral S.A., RUT 76.432.198-5, ubicado en Av. Américo Vespucio Norte 1900, Galpón 4, comuna de Pudahuel.',
      despachado: true,
      despachadoPor: 'Felipe Morales Bravo (SPD)',
      despachadoAt: Date.now() - 3600 * 1000 * 24 * 4
    },

    unidadDestinataria: 'Departamento de Seguridad Privada (OS10)',
    unidadDerivada: 'Prefectura Santiago Occidente - 26ª Comisaría Pudahuel',
    jefaturaRevisora: {
      nombre: 'Rodrigo Fuenzalida Cisternas',
      grado: 'Coronel',
      cargo: 'Jefe Depto. Seguridad Privada'
    },
    carabineroAsignado: {
      nombre: 'Carlos Morales Tapia',
      grado: 'Suboficial Mayor',
      placa: '84.192',
      dotacion: '26ª Comisaría Pudahuel'
    },
    instruccionesAsignacion: 'Efectuar levantamiento pericial en terreno aplicando rigurosamente los 12 factores de la Res. Exenta 1.820 SPD. Verificar barreras perimetrales poniente, control de camiones y tiempos de respuesta de cuadrante.',
    fechaAsignacion: Date.now() - 3600 * 1000 * 24 * 3,
    asignadoPor: 'Coronel Rodrigo Fuenzalida C.',
    historialAsignaciones: [
      {
        fecha: Date.now() - 3600 * 1000 * 24 * 3,
        unidad: 'Prefectura Santiago Occidente - 26ª Comisaría Pudahuel',
        funcionario: 'Suboficial Mayor Carlos Morales Tapia',
        asignadoPor: 'Coronel Rodrigo Fuenzalida C.',
        instrucciones: 'Efectuar levantamiento pericial en terreno aplicando rigurosamente los 12 factores de la Res. Exenta 1.820 SPD. Verificar barreras perimetrales poniente, control de camiones y tiempos de respuesta de cuadrante.'
      }
    ],

    matrizData: primaryMatrizData,
    matrizResult: primaryMatrizResult,
    fechaLevantamiento: new Date(Date.now() - 3600 * 1000 * 24 * 2).toLocaleDateString('es-CL'),
    observacionesTerreno: 'Visita inspectiva efectuada sin incidentes. Se constató alto flujo de camiones articulados. Se identificaron vulnerabilidades en iluminación perimetral sector poniente.',
    antecedentesPendientes: [],

    aclaraciones: [],
    expedienteCerrado: false,

    historial: [
      {
        id: 'h-1',
        fecha: Date.now() - 3600 * 1000 * 24 * 5,
        accion: 'Apertura de Expediente Administrativo',
        usuario: 'Felipe Morales Bravo',
        rol: 'Analista SPD',
        detalle: 'Se crea expediente para evaluación conforme al Art. 3 Ley 21.659. Se ingresan antecedentes de la instalación.',
        icono: '📂'
      },
      {
        id: 'h-2',
        fecha: Date.now() - 3600 * 1000 * 24 * 4,
        accion: 'Despacho de Oficio de Solicitud N° OF-SPD-2026-0184',
        usuario: 'Felipe Morales Bravo',
        rol: 'Analista SPD',
        detalle: 'Borrador de oficio revisado y despachado con destino a Carabineros de Chile.',
        icono: '📤'
      },
      {
        id: 'h-3',
        fecha: Date.now() - 3600 * 1000 * 24 * 3,
        accion: 'Derivación y Asignación de Funcionario',
        usuario: 'Coronel Rodrigo Fuenzalida C.',
        rol: 'Jefatura Carabineros',
        detalle: 'Derivado a Prefectura Santiago Occidente (26ª Comisaría Pudahuel). Asignado a Suboficial Mayor Carlos Morales T.',
        icono: '👮'
      }
    ]
  };

  // Case 2: In Ground / Field Inspection (San Bernardo)
  const case2Data = buildInitialMatrizData(
    'Gas y Energía del Sur Ltda.',
    'Planta de Almacenamiento San Bernardo',
    'Camino Los Morros 4120',
    'San Bernardo'
  );
  case2Data.activos = 8;
  case2Data.horario = 8;
  const case2Result = calculateScore(case2Data);

  const case2: ExpedienteAdministrativo = {
    id: 'exp-2026-0074',
    folio: 'EXP-2026-0074',
    fechaCreacion: Date.now() - 3600 * 1000 * 24 * 12,
    estado: 'en_levantamiento',
    etapaActual: 'Levantamiento en Terreno',
    responsableActual: {
      rol: 'Carabinero Evaluador',
      nombre: 'Teniente Marco Antonio Lagos B.',
      unidad: '14ª Comisaría San Bernardo',
      accionPendiente: 'Completar aplicación de la Matriz Res. Ex. 1820 y generar Informe Técnico de Terreno.'
    },
    entidad: 'Gas y Energía del Sur Ltda.',
    rut: '78.912.430-1',
    instalacion: 'Planta de Almacenamiento San Bernardo',
    tipoInstalacion: 'Infraestructura Crítica de Servicios y Combustibles',
    direccion: 'Camino Los Morros 4120',
    comuna: 'San Bernardo',
    region: 'Región Metropolitana de Santiago',
    representanteLegal: 'Gonzalo Silva Echeverría',
    contactoEmail: 'operaciones@gassur.cl',
    motivo: 'Calificación de infraestructura de almacenamiento de gas licuado conforme al Art. 3 Ley 21.659.',
    unidadSolicitanteSPD: 'División de Seguridad Privada - Depto. Entidades Obligadas (SPD)',
    responsableSPD: 'Felipe Morales Bravo',
    correoContactoSPD: 'fmorales@prevenciondeldelito.gov.cl',
    antecedentesAdjuntos: ['Certificado SEC de planta de gas', 'Planos de seguridad contra incendios'],
    oficioSolicitud: {
      numero: 'OF-SPD-2026-0152',
      fechaDespacho: '22/02/2026',
      destinatario: 'Jefe Depto. Seguridad Privada Carabineros',
      materia: 'Evaluación técnica planta de gas licuado',
      cuerpo: 'Solicita levantamiento pericial...',
      despachado: true,
      despachadoPor: 'Felipe Morales Bravo',
      despachadoAt: Date.now() - 3600 * 1000 * 24 * 11
    },
    unidadDestinataria: 'Departamento de Seguridad Privada (OS10)',
    unidadDerivada: 'Prefectura Santiago Sur - 14ª Comisaría San Bernardo',
    jefaturaRevisora: {
      nombre: 'Rodrigo Fuenzalida Cisternas',
      grado: 'Coronel',
      cargo: 'Jefe Depto. Seguridad Privada'
    },
    carabineroAsignado: {
      nombre: 'Marco Antonio Lagos Baeza',
      grado: 'Teniente',
      placa: '78.114',
      dotacion: '14ª Comisaría San Bernardo'
    },
    instruccionesAsignacion: 'Evaluar perímetro estanque de gas y sistemas de alarma antiexplosiva.',
    fechaAsignacion: Date.now() - 3600 * 1000 * 24 * 10,
    asignadoPor: 'Coronel Rodrigo Fuenzalida C.',
    historialAsignaciones: [],
    matrizData: case2Data,
    matrizResult: case2Result,
    aclaraciones: [],
    expedienteCerrado: false,
    historial: [
      {
        id: 'h2-1',
        fecha: Date.now() - 3600 * 1000 * 24 * 12,
        accion: 'Apertura de Expediente',
        usuario: 'Felipe Morales Bravo',
        rol: 'Analista SPD',
        detalle: 'Apertura por clasificación de infraestructura crítica de energía.',
        icono: '📂'
      }
    ]
  };

  // Case 3: Response Delivered to SPD / In SPD Analysis (Las Condes)
  const case3Data = buildInitialMatrizData(
    'Cadena de Retail Urbano S.A.',
    'Mall Plaza Los Dominicos - Centro Comercial',
    'Av. Padre Hurtado Sur 875',
    'Las Condes'
  );
  case3Data.tipoEntidad = 'Establecimiento Comercial / Retail';
  case3Data.afluenciaDiaria = 22000;
  case3Data.trabajadores = 1200;
  case3Data.flujoEfectivo = 320000000;
  const case3Result = calculateScore(case3Data);

  const case3: ExpedienteAdministrativo = {
    id: 'exp-2026-0063',
    folio: 'EXP-2026-0063',
    fechaCreacion: Date.now() - 3600 * 1000 * 24 * 20,
    estado: 'oficio_conductor_despachado',
    etapaActual: 'Respuesta Carabineros',
    responsableActual: {
      rol: 'Analista SPD',
      nombre: 'Felipe Morales Bravo',
      unidad: 'División de Seguridad Privada (SPD)',
      accionPendiente: 'Recepcionar oficio conductor de Carabineros y preparar Proyecto de Resolución Exenta.'
    },
    entidad: 'Cadena de Retail Urbano S.A.',
    rut: '96.882.114-K',
    instalacion: 'Mall Plaza Los Dominicos - Centro Comercial',
    tipoInstalacion: 'Establecimiento Comercial de Alta Afluencia',
    direccion: 'Av. Padre Hurtado Sur 875',
    comuna: 'Las Condes',
    region: 'Región Metropolitana de Santiago',
    representanteLegal: 'Beatriz Larraín Matte',
    contactoEmail: 'seguridad@retailurbano.cl',
    motivo: 'Evaluación técnica obligatoria por afluencia diaria superior a 10.000 personas y presencia de entidades bancarias.',
    unidadSolicitanteSPD: 'División de Seguridad Privada - Depto. Entidades Obligadas (SPD)',
    responsableSPD: 'Felipe Morales Bravo',
    correoContactoSPD: 'fmorales@prevenciondeldelito.gov.cl',
    antecedentesAdjuntos: ['Planos de arquitectura mall', 'Registro de afluencia de torniquetes'],
    oficioSolicitud: {
      numero: 'OF-SPD-2026-0128',
      fechaDespacho: '15/02/2026',
      destinatario: 'Jefe Depto. Seguridad Privada Carabineros',
      materia: 'Evaluación mall comercial de alta afluencia',
      cuerpo: 'Solicita levantamiento pericial conforme a Res. Ex. 1820...',
      despachado: true,
      despachadoPor: 'Felipe Morales Bravo',
      despachadoAt: Date.now() - 3600 * 1000 * 24 * 19
    },
    unidadDestinataria: 'Departamento de Seguridad Privada (OS10)',
    unidadDerivada: 'Prefectura Santiago Oriente - 47ª Comisaría Los Dominicos',
    jefaturaRevisora: {
      nombre: 'Rodrigo Fuenzalida Cisternas',
      grado: 'Coronel',
      cargo: 'Jefe Depto. Seguridad Privada'
    },
    carabineroAsignado: {
      nombre: 'Andrea Valenzuela Riquelme',
      grado: 'Sargento 1°',
      placa: '92.510',
      dotacion: 'Departamento de Seguridad Privada'
    },
    matrizData: case3Data,
    matrizResult: case3Result,
    fechaLevantamiento: '20/02/2026',
    historialAsignaciones: [],
    informeTecnico: {
      numero: 'IT-CARAB-2026-0294',
      fechaEmision: '24/02/2026',
      evaluadorNombre: 'Andrea Valenzuela Riquelme',
      evaluadorGrado: 'Sargento 1°',
      evaluadorPlaca: '92.510',
      unidad: 'Departamento de Seguridad Privada',
      factoresEvaluados: INDICATORS.map(ind => ({
        factorId: ind.id,
        factorNombre: ind.title,
        valor: case3Data[ind.id] || 0,
        puntaje: Number(case3Data[ind.id] || 5),
        ponderacion: WEIGHTS[ind.id] || 8.33,
        contribucion: (Number(case3Data[ind.id] || 5) * (WEIGHTS[ind.id] || 8.33)) / 100,
        observacion: 'Evaluación en visita pericial de fecha 20/02/2026.'
      })),
      puntajeTotal: case3Result.score,
      nivelRiesgo: case3Result.classification as any,
      resumenHallazgos: 'Instalación de alta complejidad operativa. Cuenta con 65 guardias de seguridad, pero se observan brechas en monitoreo central de accesos y zonas de carga.',
      medidasSugeridas: [
        'Aumentar dotación de guardias en accesos de estacionamiento nivel -1 y -2.',
        'Implementar sistema de analítica de video para detección de merodeo en pasillos técnicos.'
      ],
      antecedentesPendientes: [],
      estadoVisacion: 'visado',
      visadoPor: 'Coronel Rodrigo Fuenzalida C.',
      fechaVisacion: '25/02/2026',
      versionInmutable: {
        fecha: Date.now() - 3600 * 1000 * 24 * 7,
        puntaje: case3Result.score,
        clasificacion: case3Result.classification,
        hashSnapshot: 'SHA256-VIS-MALL-DOMINICOS-2026',
        snapshotMatriz: case3Data
      }
    },
    oficioConductor: {
      numero: 'OF-CARAB-2026-0481',
      fechaDespacho: '26/02/2026',
      emisor: 'Jefatura Departamento de Seguridad Privada de Carabineros de Chile',
      destinatario: 'Subsecretaría de Prevención del Delito (División de Seguridad Privada)',
      referencia: 'Responde Oficio SPD N° OF-SPD-2026-0128 de fecha 15/02/2026',
      sintesisTecnica: `Remite Informe Técnico N° IT-CARAB-2026-0294. La instalación obtuvo un puntaje ponderado de ${case3Result.score.toFixed(2)} puntos, clasificándose en Nivel de Riesgo ${case3Result.classification.toUpperCase()}.`,
      anexos: [
        'Matriz de Factores de Riesgo Res. Ex. N° 1.820 SPD aplicada en terreno',
        'Informe Técnico de Inspección de Terreno N° IT-CARAB-2026-0294 (Visado)',
        'Set fotográfico y fichas de verificación perimetral'
      ],
      despachado: true,
      despachadoAt: Date.now() - 3600 * 1000 * 24 * 6,
      despachadoPor: 'Coronel Rodrigo Fuenzalida C.',
      recepcionadoSPD: false
    },
    aclaraciones: [],
    expedienteCerrado: false,
    historial: [
      {
        id: 'h3-1',
        fecha: Date.now() - 3600 * 1000 * 24 * 20,
        accion: 'Apertura de Expediente',
        usuario: 'Felipe Morales Bravo',
        rol: 'Analista SPD',
        detalle: 'Apertura por afluencia de retail masivo.',
        icono: '📂'
      },
      {
        id: 'h3-2',
        fecha: Date.now() - 3600 * 1000 * 24 * 6,
        accion: 'Despacho de Oficio Conductor de Carabineros',
        usuario: 'Coronel Rodrigo Fuenzalida C.',
        rol: 'Jefatura Carabineros',
        detalle: 'Despachado oficio con informe visado a la Subsecretaría de Prevención del Delito.',
        icono: '📬'
      }
    ]
  };

  // Case 4: Resolution Issued (Quilicura)
  const case4Data = buildInitialMatrizData(
    'Exportadora Valle Central S.A.',
    'Complejo Frigorífico Quilicura',
    'Panamericana Norte Km 18.5',
    'Quilicura'
  );
  const case4Result = calculateScore(case4Data);

  const case4: ExpedienteAdministrativo = {
    id: 'exp-2026-0051',
    folio: 'EXP-2026-0051',
    fechaCreacion: Date.now() - 3600 * 1000 * 24 * 35,
    estado: 'resolucion_emitida',
    etapaActual: 'Notificación y Cierre',
    responsableActual: {
      rol: 'Analista SPD',
      nombre: 'Felipe Morales Bravo',
      unidad: 'División de Seguridad Privada (SPD)',
      accionPendiente: 'Efectuar notificación oficial por correo electrónico certificado y cerrar expediente.'
    },
    entidad: 'Exportadora Valle Central S.A.',
    rut: '81.445.670-3',
    instalacion: 'Complejo Frigorífico Quilicura',
    tipoInstalacion: 'Planta Industrial y Frigorífico Agroindustrial',
    direccion: 'Panamericana Norte Km 18.5',
    comuna: 'Quilicura',
    region: 'Región Metropolitana de Santiago',
    representanteLegal: 'Claudio Montes Vergara',
    contactoEmail: 'gerencia@vallecentral.cl',
    motivo: 'Evaluación técnica conforme al Art. 3 Ley 21.659.',
    unidadSolicitanteSPD: 'División de Seguridad Privada (SPD)',
    responsableSPD: 'Felipe Morales Bravo',
    correoContactoSPD: 'fmorales@prevenciondeldelito.gov.cl',
    antecedentesAdjuntos: ['Memoria técnica planta frigorífica'],
    oficioSolicitud: {
      numero: 'OF-SPD-2026-0094',
      fechaDespacho: '02/02/2026',
      destinatario: 'Jefe Depto. Seguridad Privada Carabineros',
      materia: 'Evaluación frigorífico agroindustrial',
      cuerpo: 'Solicita levantamiento...',
      despachado: true,
      despachadoAt: Date.now() - 3600 * 1000 * 24 * 34
    },
    unidadDestinataria: 'Departamento de Seguridad Privada (OS10)',
    unidadDerivada: 'Prefectura Santiago Norte - 59ª Comisaría Lampa',
    historialAsignaciones: [],
    matrizData: case4Data,
    matrizResult: case4Result,
    informeTecnico: {
      numero: 'IT-CARAB-2026-0210',
      fechaEmision: '12/02/2026',
      evaluadorNombre: 'Ignacio Sepúlveda Castro',
      evaluadorGrado: 'Capitán',
      evaluadorPlaca: '67.432',
      unidad: 'Prefectura Santiago Occidente',
      factoresEvaluados: [],
      puntajeTotal: 6.85,
      nivelRiesgo: 'Medio',
      resumenHallazgos: 'Instalación con cerco industrial continuo y CCTV. Riesgo medio.',
      medidasSugeridas: ['Reforzar portón de acceso a andenes de carga.'],
      antecedentesPendientes: [],
      estadoVisacion: 'visado',
      visadoPor: 'Coronel Rodrigo Fuenzalida C.',
      fechaVisacion: '14/02/2026'
    },
    oficioConductor: {
      numero: 'OF-CARAB-2026-0390',
      fechaDespacho: '16/02/2026',
      emisor: 'Jefatura Departamento de Seguridad Privada',
      destinatario: 'Subsecretaría de Prevención del Delito',
      referencia: 'Responde Oficio OF-SPD-2026-0094',
      sintesisTecnica: 'Puntaje de 6.85 puntos, Nivel de Riesgo Medio.',
      anexos: ['Informe Técnico IT-CARAB-2026-0210'],
      despachado: true,
      recepcionadoSPD: true,
      recepcionadoAt: Date.now() - 3600 * 1000 * 24 * 18,
      recepcionadoPor: 'Felipe Morales Bravo'
    },
    aclaraciones: [],
    resolucionExenta: {
      numero: 'RES-EX-2026-1215',
      fechaEmision: '22/02/2026',
      estado: 'emitida',
      vistos: [
        'La Ley N° 21.659 de Seguridad Privada.',
        'La Resolución Exenta N° 1.820 de la Subsecretaría de Prevención del Delito.',
        'El Oficio de Solicitud N° OF-SPD-2026-0094 de la SPD.',
        'El Informe Técnico N° IT-CARAB-2026-0210 y Oficio Conductor N° OF-CARAB-2026-0390 de Carabineros de Chile.'
      ],
      considerandos: [
        'Que, de acuerdo a la evaluación de la Matriz de Factores de Riesgo (Res. Ex. 1820 SPD), la instalación obtuvo un puntaje técnico de 6.85 puntos (Nivel de Riesgo Medio).',
        'Que, considerando el volumen de operaciones y la naturaleza perecible de los productos almacenados, la autoridad concuerda con la calificación técnica.',
        'Que la instalación califica como Entidad Obligada a adoptar medidas de seguridad privada conforme al Art. 3 de la Ley N° 21.659.'
      ],
      resultadoTecnicoMatriz: {
        puntaje: 6.85,
        clasificacion: 'Medio'
      },
      nivelRiesgoAutoridad: 'Medio',
      calidadEntidadObligada: true,
      fundamentacionAutoridad: 'La autoridad ministerial ratifica la clasificación técnica de riesgo Medio y determina la calidad de Entidad Obligada, disponiendo la presentación de un Estudio de Seguridad en un plazo de 60 días corridos.',
      medidasObligatorias: [
        'Presentación de Estudio de Seguridad Privada actualizado ante la autoridad fiscalizadora.',
        'Implementación de sistema de CCTV con grabación continua mínima de 30 días en accesos de carga.',
        'Mantención de dotación mínima de guardias certificados por turno.'
      ],
      plazoCumplimientoDias: 60,
      aprobadoPor: 'Dra. Paulina Soto Bustos',
      fechaAprobacion: '20/02/2026',
      emitidoPor: 'Subsecretario de Prevención del Delito',
      fechaEmisionOficial: '22/02/2026'
    },
    expedienteCerrado: false,
    historial: [
      {
        id: 'h4-1',
        fecha: Date.now() - 3600 * 1000 * 24 * 35,
        accion: 'Apertura de Expediente',
        usuario: 'Felipe Morales Bravo',
        rol: 'Analista SPD',
        detalle: 'Apertura de caso de frigorífico Quilicura.',
        icono: '📂'
      },
      {
        id: 'h4-2',
        fecha: Date.now() - 3600 * 1000 * 24 * 14,
        accion: 'Emisión de Resolución Exenta N° RES-EX-2026-1215',
        usuario: 'Paulina Soto Bustos',
        rol: 'Autoridad Resolutora SPD',
        detalle: 'Se aprueba y emite Resolución Exenta que declara Entidad Obligada a Exportadora Valle Central S.A.',
        icono: '📜'
      }
    ]
  };

  return [primaryCase, case2, case3, case4];
};

export const loadExpedientesFromStorage = (): ExpedienteAdministrativo[] => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
  } catch (err) {
    console.error('Error loading expedientes from localStorage:', err);
  }

  const initial = createInitialDemoExpedientes();
  saveExpedientesToStorage(initial);
  return initial;
};

export const saveExpedientesToStorage = (expedientes: ExpedienteAdministrativo[]): void => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(expedientes));
  } catch (err) {
    console.error('Error saving expedientes to localStorage:', err);
  }
};

export const getExpedienteById = (id: string): ExpedienteAdministrativo | undefined => {
  const all = loadExpedientesFromStorage();
  return all.find(e => e.id === id);
};

export const updateExpediente = (updated: ExpedienteAdministrativo): void => {
  const all = loadExpedientesFromStorage();
  const idx = all.findIndex(e => e.id === updated.id);
  if (idx !== -1) {
    all[idx] = updated;
  } else {
    all.unshift(updated);
  }
  saveExpedientesToStorage(all);
};

export const resetAllExpedientes = (): ExpedienteAdministrativo[] => {
  const initial = createInitialDemoExpedientes();
  saveExpedientesToStorage(initial);
  return initial;
};

/**
 * Registra el despacho del oficio de solicitud de la SPD a Carabineros
 */
export const registrarDespachoSolicitud = (
  expedienteId: string,
  despachadoPor: string
): ExpedienteAdministrativo => {
  const exp = getExpedienteById(expedienteId);
  if (!exp) throw new Error('Expediente no encontrado');

  // Control anti-duplicación
  if (exp.oficioSolicitud.despachado) {
    return exp;
  }

  exp.oficioSolicitud.despachado = true;
  exp.oficioSolicitud.despachadoPor = despachadoPor;
  exp.oficioSolicitud.despachadoAt = Date.now();
  exp.oficioSolicitud.fechaDespacho = new Date().toLocaleDateString('es-CL');
  exp.estado = 'solicitud_despachada';
  exp.etapaActual = 'Derivación y Asignación';
  exp.responsableActual = {
    rol: 'Jefatura de Carabineros',
    nombre: 'Coronel Rodrigo Fuenzalida C.',
    unidad: 'Departamento de Seguridad Privada',
    accionPendiente: 'Derivar solicitud a Comisaría territorial y asignar Carabinero Evaluador.'
  };

  exp.historial.unshift({
    id: `h-${Date.now()}`,
    fecha: Date.now(),
    accion: `Despacho de Oficio ${exp.oficioSolicitud.numero}`,
    usuario: despachadoPor,
    rol: 'Analista SPD',
    detalle: 'Oficio de solicitud de evaluación despachado formalmente a Carabineros de Chile.',
    icono: '📤'
  });

  updateExpediente(exp);
  return exp;
};

/**
 * Deriva la solicitud y asigna el carabinero evaluador
 */
export const registrarAsignacionCarabinero = (
  expedienteId: string,
  unidad: string,
  carabinero: { nombre: string; grado: string; placa: string; dotacion: string },
  jefatura: { nombre: string; grado: string; cargo: string },
  instrucciones: string,
  asignadoPor: string
): ExpedienteAdministrativo => {
  const exp = getExpedienteById(expedienteId);
  if (!exp) throw new Error('Expediente no encontrado');

  exp.unidadDerivada = unidad;
  exp.carabineroAsignado = carabinero;
  exp.jefaturaRevisora = jefatura;
  exp.instruccionesAsignacion = instrucciones;
  exp.fechaAsignacion = Date.now();
  exp.asignadoPor = asignadoPor;
  exp.estado = 'asignada_unidad';
  exp.etapaActual = 'Levantamiento en Terreno';
  exp.responsableActual = {
    rol: 'Carabinero Evaluador',
    nombre: carabinero.nombre,
    unidad: unidad,
    accionPendiente: 'Abrir matriz de riesgo, realizar visita de terreno y emitir informe técnico.'
  };

  // Historial de reasignaciones
  exp.historialAsignaciones.unshift({
    fecha: Date.now(),
    unidad,
    funcionario: `${carabinero.grado} ${carabinero.nombre} (Placa ${carabinero.placa})`,
    asignadoPor,
    instrucciones
  });

  exp.historial.unshift({
    id: `h-${Date.now()}`,
    fecha: Date.now(),
    accion: 'Asignación de Carabinero Evaluador',
    usuario: asignadoPor,
    rol: 'Jefatura Carabineros',
    detalle: `Derivado a ${unidad}. Asignado a ${carabinero.grado} ${carabinero.nombre}. Instrucciones: "${instrucciones}"`,
    icono: '👮'
  });

  updateExpediente(exp);
  return exp;
};

/**
 * Vincula o actualiza los datos de la Matriz Res. Ex. 1820
 */
export const vincularEvaluacionMatriz = (
  expedienteId: string,
  matrixData: RiskData,
  matrixResult: CalculationResult,
  auditId?: string,
  usuarioActual: string = 'Carabinero Evaluador'
): ExpedienteAdministrativo => {
  const exp = getExpedienteById(expedienteId);
  if (!exp) throw new Error('Expediente no encontrado');

  exp.matrizData = { ...matrixData };
  exp.matrizResult = { ...matrixResult };
  if (auditId) exp.auditIdVinculado = auditId;
  exp.fechaLevantamiento = new Date().toLocaleDateString('es-CL');
  exp.estado = 'en_levantamiento';
  exp.etapaActual = 'Levantamiento en Terreno';

  exp.historial.unshift({
    id: `h-${Date.now()}`,
    fecha: Date.now(),
    accion: 'Actualización de Matriz Res. Ex. 1820',
    usuario: usuarioActual,
    rol: 'Carabinero Evaluador',
    detalle: `Puntaje técnico actualizado a ${matrixResult.score.toFixed(2)} puntos (Riesgo ${matrixResult.classification.toUpperCase()}).`,
    icono: '📝'
  });

  updateExpediente(exp);
  return exp;
};

/**
 * Genera el informe técnico de terreno y lo remite a visación de jefatura
 */
export const emitirInformeTecnico = (
  expedienteId: string,
  resumenHallazgos: string,
  medidasSugeridas: string[],
  antecedentesPendientes: string[],
  usuarioActual: string
): ExpedienteAdministrativo => {
  const exp = getExpedienteById(expedienteId);
  if (!exp) throw new Error('Expediente no encontrado');

  const matrizResult = exp.matrizResult || calculateScore(exp.matrizData);
  const evaluador = exp.carabineroAsignado || {
    nombre: 'Carlos Morales Tapia',
    grado: 'Suboficial Mayor',
    placa: '84.192',
    dotacion: exp.unidadDerivada || '26ª Comisaría Pudahuel'
  };

  const numeroInforme = exp.informeTecnico?.numero || `IT-CARAB-2026-${Math.floor(1000 + Math.random() * 9000)}`;

  const factoresEvaluados: FactorEvaluado[] = INDICATORS.map(ind => {
    const rawVal = exp.matrizData[ind.id] || 0;
    const numVal = typeof rawVal === 'number' ? rawVal : Number(rawVal) || 5;
    return {
      factorId: ind.id,
      factorNombre: ind.title,
      valor: rawVal,
      puntaje: numVal,
      ponderacion: WEIGHTS[ind.id] || 8.33,
      contribucion: (numVal * (WEIGHTS[ind.id] || 8.33)) / 100,
      observacion: exp.matrizData.observations?.[ind.id] || 'Conforme a inspección en terreno.'
    };
  });

  exp.informeTecnico = {
    numero: numeroInforme,
    fechaEmision: new Date().toLocaleDateString('es-CL'),
    evaluadorNombre: evaluador.nombre,
    evaluadorGrado: evaluador.grado,
    evaluadorPlaca: evaluador.placa,
    unidad: exp.unidadDerivada || evaluador.dotacion,
    factoresEvaluados,
    puntajeTotal: matrizResult.score,
    nivelRiesgo: matrizResult.classification as any,
    resumenHallazgos,
    medidasSugeridas,
    antecedentesPendientes,
    estadoVisacion: 'pendiente'
  };

  exp.estado = 'informe_emitido';
  exp.etapaActual = 'Visación de Informe';
  exp.responsableActual = {
    rol: 'Jefatura de Carabineros',
    nombre: exp.jefaturaRevisora?.nombre || 'Coronel Rodrigo Fuenzalida C.',
    unidad: 'Departamento de Seguridad Privada',
    accionPendiente: 'Revisar informe técnico pericial, visar informe o devolver con observaciones.'
  };

  exp.historial.unshift({
    id: `h-${Date.now()}`,
    fecha: Date.now(),
    accion: `Emisión de Informe Técnico ${numeroInforme}`,
    usuario: usuarioActual,
    rol: 'Carabinero Evaluador',
    detalle: `Informe técnico remitido a visación de jefatura con puntaje ${matrizResult.score.toFixed(2)} (${matrizResult.classification}).`,
    icono: '📋'
  });

  updateExpediente(exp);
  return exp;
};

/**
 * Visa el informe técnico y genera automáticamente el borrador de oficio conductor
 */
export const visarInformeTecnico = (
  expedienteId: string,
  visadoPor: string
): ExpedienteAdministrativo => {
  const exp = getExpedienteById(expedienteId);
  if (!exp) throw new Error('Expediente no encontrado');
  if (!exp.informeTecnico) throw new Error('No existe informe técnico para visar');

  exp.informeTecnico.estadoVisacion = 'visado';
  exp.informeTecnico.visadoPor = visadoPor;
  exp.informeTecnico.fechaVisacion = new Date().toLocaleDateString('es-CL');
  
  // Guardar versión inmutable identificable
  exp.informeTecnico.versionInmutable = {
    fecha: Date.now(),
    puntaje: exp.informeTecnico.puntajeTotal,
    clasificacion: exp.informeTecnico.nivelRiesgo,
    hashSnapshot: `SHA256-VIS-${exp.folio}-${Date.now().toString(36).toUpperCase()}`,
    snapshotMatriz: JSON.parse(JSON.stringify(exp.matrizData))
  };

  exp.estado = 'informe_visado';
  exp.etapaActual = 'Respuesta Carabineros';

  // Generar borrador de Oficio Conductor de Carabineros a SPD si no existe
  if (!exp.oficioConductor) {
    const numOficio = `OF-CARAB-2026-${Math.floor(1000 + Math.random() * 9000)}`;
    exp.oficioConductor = {
      numero: numOficio,
      emisor: 'Jefatura Departamento de Seguridad Privada de Carabineros de Chile',
      destinatario: 'Subsecretaría de Prevención del Delito (División de Seguridad Privada)',
      referencia: `Responde Oficio SPD N° ${exp.oficioSolicitud.numero} de fecha ${exp.oficioSolicitud.fechaDespacho || 'reciente'}`,
      sintesisTecnica: `Remite Informe Técnico de Inspección N° ${exp.informeTecnico.numero}. La instalación "${exp.instalacion}" obtuvo un puntaje técnico ponderado de ${exp.informeTecnico.puntajeTotal.toFixed(2)} puntos, clasificándose en Nivel de Riesgo ${exp.informeTecnico.nivelRiesgo.toUpperCase()} conforme a la Matriz de Factores de Riesgo de la Res. Ex. N° 1.820 SPD.`,
      anexos: [
        'Matriz de Factores de Riesgo (Res. Ex. N° 1.820 SPD) aplicada en terreno',
        `Informe Técnico Pericial Visado N° ${exp.informeTecnico.numero}`,
        'Set fotográfico y fichas de inspección de terreno'
      ],
      despachado: false,
      recepcionadoSPD: false
    };
  }

  exp.responsableActual = {
    rol: 'Jefatura de Carabineros',
    nombre: visadoPor,
    unidad: 'Departamento de Seguridad Privada',
    accionPendiente: 'Revisar y despachar Oficio Conductor de respuesta a la Subsecretaría de Prevención del Delito.'
  };

  exp.historial.unshift({
    id: `h-${Date.now()}`,
    fecha: Date.now(),
    accion: 'Visación de Informe Técnico',
    usuario: visadoPor,
    rol: 'Jefatura Carabineros',
    detalle: `Informe N° ${exp.informeTecnico.numero} visado formalmente. Generado borrador de oficio conductor ${exp.oficioConductor.numero}.`,
    icono: '✅'
  });

  updateExpediente(exp);
  return exp;
};

/**
 * Devuelve el informe técnico con observaciones para corrección
 */
export const devolverInformeTecnico = (
  expedienteId: string,
  motivoDevolucion: string,
  devueltoPor: string
): ExpedienteAdministrativo => {
  const exp = getExpedienteById(expedienteId);
  if (!exp) throw new Error('Expediente no encontrado');
  if (!exp.informeTecnico) throw new Error('No existe informe técnico');

  exp.informeTecnico.estadoVisacion = 'devuelto';
  exp.informeTecnico.motivoDevolucion = motivoDevolucion;
  exp.informeTecnico.devueltoPor = devueltoPor;
  exp.informeTecnico.fechaDevolucion = new Date().toLocaleDateString('es-CL');

  exp.estado = 'informe_devuelto';
  exp.etapaActual = 'Levantamiento en Terreno';
  exp.responsableActual = {
    rol: 'Carabinero Evaluador',
    nombre: exp.carabineroAsignado?.nombre || 'Carabinero Asignado',
    unidad: exp.unidadDerivada || 'Comisaría Asignada',
    accionPendiente: `Subsanar observaciones de jefatura: "${motivoDevolucion}" y reenviar informe corregido.`
  };

  exp.historial.unshift({
    id: `h-${Date.now()}`,
    fecha: Date.now(),
    accion: 'Devolución de Informe con Observaciones',
    usuario: devueltoPor,
    rol: 'Jefatura Carabineros',
    detalle: `Informe devuelto para corrección por el evaluador. Motivo: "${motivoDevolucion}"`,
    icono: '↩️'
  });

  updateExpediente(exp);
  return exp;
};

/**
 * Despacha el Oficio Conductor de Carabineros a la SPD
 */
export const despacharOficioConductor = (
  expedienteId: string,
  despachadoPor: string
): ExpedienteAdministrativo => {
  const exp = getExpedienteById(expedienteId);
  if (!exp) throw new Error('Expediente no encontrado');
  if (!exp.oficioConductor) throw new Error('No existe oficio conductor');

  // Control anti-duplicación
  if (exp.oficioConductor.despachado) {
    return exp;
  }

  exp.oficioConductor.despachado = true;
  exp.oficioConductor.despachadoPor = despachadoPor;
  exp.oficioConductor.despachadoAt = Date.now();
  exp.oficioConductor.fechaDespacho = new Date().toLocaleDateString('es-CL');

  exp.estado = 'oficio_conductor_despachado';
  exp.etapaActual = 'Respuesta Carabineros';
  exp.responsableActual = {
    rol: 'Analista SPD',
    nombre: exp.responsableSPD || 'Felipe Morales Bravo',
    unidad: exp.unidadSolicitanteSPD || 'División de Seguridad Privada SPD',
    accionPendiente: 'Recepcionar oficio conductor de Carabineros e iniciar revisión de antecedentes para resolución.'
  };

  exp.historial.unshift({
    id: `h-${Date.now()}`,
    fecha: Date.now(),
    accion: `Despacho de Oficio Conductor ${exp.oficioConductor.numero}`,
    usuario: despachadoPor,
    rol: 'Jefatura Carabineros',
    detalle: 'Oficio conductor despachado a la Subsecretaría de Prevención del Delito con Informe y Matriz adjuntos.',
    icono: '📬'
  });

  updateExpediente(exp);
  return exp;
};

/**
 * Registra la recepción del oficio conductor en la SPD
 */
export const recepcionarOficioConductorSPD = (
  expedienteId: string,
  recepcionadoPor: string
): ExpedienteAdministrativo => {
  const exp = getExpedienteById(expedienteId);
  if (!exp) throw new Error('Expediente no encontrado');
  if (!exp.oficioConductor) throw new Error('No existe oficio conductor');

  exp.oficioConductor.recepcionadoSPD = true;
  exp.oficioConductor.recepcionadoAt = Date.now();
  exp.oficioConductor.recepcionadoPor = recepcionadoPor;

  exp.estado = 'en_analisis_spd';
  exp.etapaActual = 'Resolución Exenta SPD';
  exp.responsableActual = {
    rol: 'Analista / Autoridad SPD',
    nombre: recepcionadoPor,
    unidad: 'División de Seguridad Privada (SPD)',
    accionPendiente: 'Solicitar aclaraciones si corresponde o preparar Proyecto de Resolución Exenta.'
  };

  exp.historial.unshift({
    id: `h-${Date.now()}`,
    fecha: Date.now(),
    accion: 'Recepción Oficial en SPD',
    usuario: recepcionadoPor,
    rol: 'Analista SPD',
    detalle: `Recepción conforme de Oficio Conductor ${exp.oficioConductor.numero} y antecedentes periciales de Carabineros.`,
    icono: '📥'
  });

  updateExpediente(exp);
  return exp;
};

/**
 * Agrega una solicitud de aclaración dentro del expediente
 */
export const agregarAclaracion = (
  expedienteId: string,
  pregunta: string,
  destinatario: string,
  solicitante: string
): ExpedienteAdministrativo => {
  const exp = getExpedienteById(expedienteId);
  if (!exp) throw new Error('Expediente no encontrado');

  const aclaracion = {
    id: `acl-${Date.now()}`,
    fecha: Date.now(),
    solicitante,
    pregunta,
    destinatario
  };

  exp.aclaraciones.push(aclaracion);

  exp.historial.unshift({
    id: `h-${Date.now()}`,
    fecha: Date.now(),
    accion: 'Solicitud de Aclaración',
    usuario: solicitante,
    rol: 'Analista SPD',
    detalle: `Se solicita aclaración técnica a ${destinatario}: "${pregunta}"`,
    icono: '❓'
  });

  updateExpediente(exp);
  return exp;
};

/**
 * Responde una aclaración dentro del expediente
 */
export const responderAclaracion = (
  expedienteId: string,
  aclaracionId: string,
  respuesta: string,
  respondidoPor: string
): ExpedienteAdministrativo => {
  const exp = getExpedienteById(expedienteId);
  if (!exp) throw new Error('Expediente no encontrado');

  const acl = exp.aclaraciones.find(a => a.id === aclaracionId);
  if (acl) {
    acl.respuesta = respuesta;
    acl.fechaRespuesta = Date.now();
    acl.respondidoPor = respondidoPor;
  }

  exp.historial.unshift({
    id: `h-${Date.now()}`,
    fecha: Date.now(),
    accion: 'Respuesta de Aclaración',
    usuario: respondidoPor,
    rol: 'Carabineros / Informante',
    detalle: `Aclaración respondida: "${respuesta}"`,
    icono: '💬'
  });

  updateExpediente(exp);
  return exp;
};

/**
 * Prepara o actualiza el Proyecto de Resolución Exenta SPD
 */
export const guardarProyectoResolucion = (
  expedienteId: string,
  nivelRiesgoAutoridad: 'Bajo' | 'Medio' | 'Alto' | 'Crítico',
  calidadEntidadObligada: boolean,
  fundamentacionAutoridad: string,
  justificacionDiferenciaTecnica: string = '',
  medidasObligatorias: string[],
  plazoCumplimientoDias: number = 60,
  usuarioActual: string
): ExpedienteAdministrativo => {
  const exp = getExpedienteById(expedienteId);
  if (!exp) throw new Error('Expediente no encontrado');

  const scoreMatriz = exp.informeTecnico?.puntajeTotal || exp.matrizResult?.score || 7.2;
  const nivelMatriz = exp.informeTecnico?.nivelRiesgo || (exp.matrizResult?.classification as any) || 'Alto';

  const vistos = [
    'Lo dispuesto en la Ley N° 21.659 sobre Seguridad Privada, especialmente sus artículos 3°, 4° y transitorios.',
    'La Resolución Exenta N° 1.820 de la Subsecretaría de Prevención del Delito, que aprueba la Matriz de Factores de Riesgo.',
    `El Oficio de Solicitud N° ${exp.oficioSolicitud.numero} emanado de esta Subsecretaría de Prevención del Delito.`,
    `El Informe Técnico de Terreno N° ${exp.informeTecnico?.numero || 'S/N'} emitido por ${exp.informeTecnico?.unidad || 'Carabineros de Chile'}.`,
    `El Oficio Conductor N° ${exp.oficioConductor?.numero || 'S/N'} de Carabineros de Chile dirigido a esta autoridad.`
  ];

  const considerandos = [
    `1. Que, con fecha ${exp.oficioSolicitud.fechaDespacho || 'reciente'}, esta Subsecretaría requirió a Carabineros de Chile la evaluación técnica del establecimiento denominado "${exp.instalacion}", ubicado en ${exp.direccion}, comuna de ${exp.comuna}, de propiedad de la empresa ${exp.entidad}, RUT ${exp.rut}.`,
    `2. Que, personal fiscalizador de Carabineros de Chile aplicó en terreno la Matriz de Factores de Riesgo aprobada por Resolución Exenta N° 1.820, arrojando un puntaje técnico ponderado de ${scoreMatriz.toFixed(2)} puntos, clasificando a la instalación en Nivel de Riesgo ${nivelMatriz.toUpperCase()}.`,
    `3. Que, en mérito de los antecedentes tenidos a la vista, las características operacionales y los factores de entorno analizados, esta autoridad ha determinado calificar el riesgo de la instalación en nivel ${nivelRiesgoAutoridad.toUpperCase()}${nivelRiesgoAutoridad !== nivelMatriz ? `, justificándose la discrepancia en los fundamentos de este acto administrativo` : ''}.`,
    `4. Que, de conformidad con lo establecido en el artículo 3° de la Ley N° 21.659, corresponde a esta Subsecretaría calificar si el establecimiento reviste la calidad de Entidad Obligada a adoptar medidas de seguridad privada.`
  ];

  exp.resolucionExenta = {
    numero: exp.resolucionExenta?.numero || undefined,
    estado: 'borrador',
    vistos,
    considerandos,
    resultadoTecnicoMatriz: {
      puntaje: scoreMatriz,
      clasificacion: nivelMatriz
    },
    nivelRiesgoAutoridad,
    calidadEntidadObligada,
    fundamentacionAutoridad,
    justificacionDiferenciaTecnica,
    medidasObligatorias,
    plazoCumplimientoDias,
    aprobadoPor: undefined,
    emitidoPor: undefined
  };

  exp.estado = 'resolucion_borrador';
  exp.etapaActual = 'Resolución Exenta SPD';
  exp.responsableActual = {
    rol: 'Autoridad Resolutora SPD',
    nombre: 'Dra. Paulina Soto Bustos',
    unidad: 'División Jurídica y de Seguridad Privada (SPD)',
    accionPendiente: 'Revisar, aprobar y emitir oficialmente la Resolución Exenta.'
  };

  exp.historial.unshift({
    id: `h-${Date.now()}`,
    fecha: Date.now(),
    accion: 'Elaboración de Proyecto de Resolución Exenta',
    usuario: usuarioActual,
    rol: 'Analista SPD',
    detalle: `Proyecto de resolución guardado. Riesgo determinado: ${nivelRiesgoAutoridad.toUpperCase()} | Entidad Obligada: ${calidadEntidadObligada ? 'SÍ' : 'NO'}.`,
    icono: '📜'
  });

  updateExpediente(exp);
  return exp;
};

/**
 * Aprueba y emite oficialmente la Resolución Exenta
 */
export const emitirResolucionExenta = (
  expedienteId: string,
  numeroResolucion: string,
  emitidoPor: string
): ExpedienteAdministrativo => {
  const exp = getExpedienteById(expedienteId);
  if (!exp) throw new Error('Expediente no encontrado');
  if (!exp.resolucionExenta) throw new Error('No existe proyecto de resolución');

  exp.resolucionExenta.numero = numeroResolucion;
  exp.resolucionExenta.estado = 'emitida';
  exp.resolucionExenta.fechaEmision = new Date().toLocaleDateString('es-CL');
  exp.resolucionExenta.fechaEmisionOficial = new Date().toLocaleDateString('es-CL');
  exp.resolucionExenta.emitidoPor = emitidoPor;
  exp.resolucionExenta.aprobadoPor = emitidoPor;

  exp.estado = 'resolucion_emitida';
  exp.etapaActual = 'Notificación y Cierre';
  exp.responsableActual = {
    rol: 'Oficina de Partes / Analista SPD',
    nombre: 'Felipe Morales Bravo',
    unidad: 'División de Seguridad Privada (SPD)',
    accionPendiente: 'Efectuar notificación oficial a la entidad obligada y registrar constancia de cierre.'
  };

  exp.historial.unshift({
    id: `h-${Date.now()}`,
    fecha: Date.now(),
    accion: `Emisión Oficial de Resolución Exenta N° ${numeroResolucion}`,
    usuario: emitidoPor,
    rol: 'Autoridad Resolutora SPD',
    detalle: `Resolución Exenta formalmente aprobada y firmada. Calificación de Entidad Obligada: ${exp.resolucionExenta.calidadEntidadObligada ? 'SÍ' : 'NO'}.`,
    icono: '🏛️'
  });

  updateExpediente(exp);
  return exp;
};

/**
 * Registra la notificación oficial a la entidad y cierra el expediente
 */
export const registrarNotificacionYCierre = (
  expedienteId: string,
  destinatario: string,
  medio: 'Correo Electrónico Certificado (Ley 19.880)' | 'Carta Certificada' | 'Notificación Personal por Ministro de Fe',
  constanciaNumero: string,
  observaciones: string,
  notificadoPor: string
): ExpedienteAdministrativo => {
  const exp = getExpedienteById(expedienteId);
  if (!exp) throw new Error('Expediente no encontrado');

  exp.notificacion = {
    destinatario,
    medio,
    fechaNotificacion: new Date().toLocaleDateString('es-CL') + ' ' + new Date().toLocaleTimeString('es-CL', { hour: '2-digit', minute: '2-digit' }),
    constanciaNumero,
    observaciones,
    notificado: true,
    notificadoPor
  };

  exp.expedienteCerrado = true;
  exp.fechaCierre = Date.now();
  exp.cerradoPor = notificadoPor;
  exp.estado = 'notificado_cerrado';
  exp.etapaActual = 'Notificación y Cierre';
  exp.responsableActual = {
    rol: 'Expediente Cerrado',
    nombre: 'Archivo Central SPD',
    unidad: 'Registro Nacional de Entidades Obligadas (Ley 21.659)',
    accionPendiente: 'Ninguna. Expediente administrativo tramitado, notificado y archivado conforme a derecho.'
  };

  exp.historial.unshift({
    id: `h-${Date.now()}`,
    fecha: Date.now(),
    accion: 'Notificación Oficial y Cierre de Expediente',
    usuario: notificadoPor,
    rol: 'Analista SPD',
    detalle: `Notificación practicada a ${destinatario} mediante ${medio} (Constancia N° ${constanciaNumero}). Expediente cerrado y archivado.`,
    icono: '🔒'
  });

  updateExpediente(exp);
  return exp;
};
