import { SimulatedProfile, RoleTask } from '../types';

export const SIMULATED_PROFILES: SimulatedProfile[] = [
  {
    id: 'gerente_comercial',
    role: 'gerente_comercial',
    name: 'Carlos Mendoza Valdés',
    title: 'Gerente Comercial Nacional',
    email: 'gerente@factorprotege.cl',
    phone: '+56 9 8452 1190',
    zone: 'Cobertura Nacional (RM, V, VIII)',
    avatarIcon: '👔',
    badgeColor: 'bg-blue-500/10 text-blue-600 border-blue-200 dark:border-blue-900/40 dark:text-blue-400',
    accentColor: '#1a73e8',
    description: 'Lidera la estrategia comercial, supervisión de pipeline por RUT corporativo, aprobación de cotizaciones de seguridad y conversión de brechas a contratos.',
    responsibilities: [
      'Monitoreo del Pipeline Comercial consolidado por RUT y Sucursales',
      'Aprobación de propuestas económicas y cotizaciones de mitigación DS 209',
      'Asignación de cartera corporativa y metas de conversión a Ejecutivos',
      'Supervisión de volumen de activos protegidos ($CLP) y margen de proyectos',
      'Generación de reportes ejecutivos para Directorio y Clientes Clave'
    ],
    tasks: [
      {
        id: 'task-gc-1',
        role: 'gerente_comercial',
        title: 'Revisar cartera y cotizaciones pendientes ($185M CLP)',
        description: 'Evaluar conversión de brechas críticas en contratos de seguridad electrónica para cadenas multi-sucursal.',
        category: 'Comercial',
        priority: 'alta',
        status: 'pendiente',
        dueDate: 'Hoy, 18:00 hrs',
        targetEntity: 'Cartera Global Multi-Sucursal',
        actionKey: 'open_commercial_dashboard'
      },
      {
        id: 'task-gc-2',
        role: 'gerente_comercial',
        title: 'Aprobar propuesta de mitigación CCTV & Guardias',
        description: 'Validar presupuesto de implementación de cerco perimetral y analítica de video para cliente retail.',
        category: 'Comercial',
        priority: 'alta',
        status: 'en_proceso',
        dueDate: 'Mañana, 12:00 hrs',
        targetEntity: 'Retail Falabella S.A. - 5 Sucursales',
        actionKey: 'open_action_plan'
      },
      {
        id: 'task-gc-3',
        role: 'gerente_comercial',
        title: 'Asignar ejecutivos a nuevas sucursales de Retail',
        description: 'Distribuir 8 sucursales recién registradas entre la fuerza de ventas para prospección en terreno.',
        category: 'Administrativa',
        priority: 'media',
        status: 'pendiente',
        dueDate: 'Jueves, 17:00 hrs',
        targetEntity: 'Cencosud & SMU Cuentas Clave',
        actionKey: 'open_commercial_dashboard'
      },
      {
        id: 'task-gc-4',
        role: 'gerente_comercial',
        title: 'Informe mensual de activos protegidos vs siniestralidad',
        description: 'Consolidar KPIs de reducción de riesgo para presentación comercial a aseguradoras y banca.',
        category: 'Comercial',
        priority: 'media',
        status: 'completada',
        dueDate: 'Ayer',
        targetEntity: 'Directorio Factor Protege',
        actionKey: 'open_commercial_dashboard'
      }
    ]
  },
  {
    id: 'supervisor',
    role: 'supervisor',
    name: 'Ing. Claudia Morales Riquelme',
    title: 'Supervisora Técnica Zonal RM',
    email: 'supervisor@factorprotege.cl',
    phone: '+56 9 7321 9940',
    zone: 'Región Metropolitana (Zonas Norte y Poniente)',
    avatarIcon: '🛡️',
    badgeColor: 'bg-emerald-500/10 text-emerald-600 border-emerald-200 dark:border-emerald-900/40 dark:text-emerald-400',
    accentColor: '#1e8e3e',
    description: 'Control de calidad técnico, visación de Estudios de Seguridad Ley 21.659, auditoría del cuestionario DS 209 y cumplimiento normativo OS-10.',
    responsibilities: [
      'Visación técnica y aprobación de Estudios de Seguridad en la Bandeja de Entrada',
      'Auditoría de cumplimiento de la Matriz de Vulnerabilidades DS 209',
      'Control de plazos legales de subsanación ante la Autoridad Fiscalizadora',
      'Supervisión de acreditación OS-10 y protocolos de respuesta ante incidentes',
      'Validación de directivas de funcionamiento y planes de contingencia'
    ],
    tasks: [
      {
        id: 'task-sup-1',
        role: 'supervisor',
        title: 'Visar Estudio de Seguridad DS 209 pendiente',
        description: 'Revisar cálculo normativo, matriz de 12 factores y respaldo fotográfico antes del envío oficial.',
        category: 'Supervisión',
        priority: 'alta',
        status: 'pendiente',
        dueDate: 'Hoy, 16:30 hrs',
        targetEntity: 'Centro Logístico Estratégico Quilicura',
        actionKey: 'open_supervisor_inbox'
      },
      {
        id: 'task-sup-2',
        role: 'supervisor',
        title: 'Auditar matriz de vulnerabilidades físicas DS 209',
        description: 'Comprobar que se hayan evaluado barreras perimetrales, CCTV con 30 días de grabación y dotación de guardias.',
        category: 'Técnica',
        priority: 'alta',
        status: 'en_proceso',
        dueDate: 'Hoy, 19:00 hrs',
        targetEntity: 'Casa Matriz Providencia - Banco Global',
        actionKey: 'open_ds209'
      },
      {
        id: 'task-sup-3',
        role: 'supervisor',
        title: 'Verificar acreditaciones OS-10 de guardias',
        description: 'Validar nómina de personal de seguridad privada y directivas de funcionamiento autorizadas.',
        category: 'Fiscalización',
        priority: 'media',
        status: 'pendiente',
        dueDate: 'Viernes, 14:00 hrs',
        targetEntity: 'Sucursal Mall Plaza Oeste',
        actionKey: 'open_action_plan'
      },
      {
        id: 'task-sup-4',
        role: 'supervisor',
        title: 'Validar plan de contingencia por alto flujo en horario nocturno',
        description: 'Ajustar protocolo de evacuación y coordinación con Carabineros del cuadrante.',
        category: 'Supervisión',
        priority: 'media',
        status: 'completada',
        dueDate: 'Ayer',
        targetEntity: 'Planta Industrial Pudahuel',
        actionKey: 'open_audit_flow'
      }
    ]
  },
  {
    id: 'ejecutivo_comercial',
    role: 'ejecutivo_comercial',
    name: 'Rodrigo Santander Palma',
    title: 'Ejecutivo Comercial Cuentas Corporativas',
    email: 'ejecutivo@factorprotege.cl',
    phone: '+56 9 9123 4402',
    zone: 'Santiago Oriente y Centro',
    avatarIcon: '💼',
    badgeColor: 'bg-amber-500/10 text-amber-600 border-amber-200 dark:border-amber-900/40 dark:text-amber-400',
    accentColor: '#f59e0b',
    description: 'Gestión directa de clientes, prospección de sedes por RUT, seguimiento a cotizaciones generadas por el estudio técnico y cierre de negocios.',
    responsibilities: [
      'Prospección y alta de clientes por RUT y red de sucursales',
      'Traducción de brechas técnicas de seguridad en oportunidades comerciales',
      'Elaboración y presentación de presupuestos de CCTV, control de acceso y guardias',
      'Seguimiento a estados de cotizaciones (Cotizado, Negociación, Ganada, Perdida)',
      'Fidelización y agendamiento de revisiones preventivas periódicas'
    ],
    tasks: [
      {
        id: 'task-ej-1',
        role: 'ejecutivo_comercial',
        title: 'Registrar nuevo Cliente Multi-sucursal (RUT 77.102.340-5)',
        description: 'Ingresar razón social, representante legal y las primeras 3 sucursales del cliente en la plataforma.',
        category: 'Comercial',
        priority: 'alta',
        status: 'pendiente',
        dueDate: 'Hoy, 15:00 hrs',
        targetEntity: 'Distribuidora Central de Alimentos S.A.',
        actionKey: 'open_commercial_dashboard'
      },
      {
        id: 'task-ej-2',
        role: 'ejecutivo_comercial',
        title: 'Presentar cotización de CCTV Analítico & Alarmas ($24M CLP)',
        description: 'Reunión presencial con el Gerente de Operaciones para sustentar mitigación exigida por DS 209.',
        category: 'Comercial',
        priority: 'alta',
        status: 'en_proceso',
        dueDate: 'Mañana, 10:30 hrs',
        targetEntity: 'Sucursal Vitacura - Retail Luxury',
        actionKey: 'open_action_plan'
      },
      {
        id: 'task-ej-3',
        role: 'ejecutivo_comercial',
        title: 'Registrar motivo de oportunidad cerrada / ganada',
        description: 'Actualizar en la cartera la adjudicación del contrato de mantención de barreras automáticas.',
        category: 'Comercial',
        priority: 'media',
        status: 'pendiente',
        dueDate: 'Jueves, 18:00 hrs',
        targetEntity: 'Edificio Corporativo El Bosque',
        actionKey: 'open_commercial_dashboard'
      },
      {
        id: 'task-ej-4',
        role: 'ejecutivo_comercial',
        title: 'Coordinar visita de auditoría técnica con evaluador de campo',
        description: 'Fijar fecha de levantamiento en terreno para Centro de Distribución Lo Boza.',
        category: 'Comercial',
        priority: 'baja',
        status: 'completada',
        dueDate: 'Ayer',
        targetEntity: 'Bodegas San Francisco',
        actionKey: 'open_commercial_dashboard'
      }
    ]
  },
  {
    id: 'consultant',
    role: 'consultant',
    name: 'Cap. (R) Manuel Valenzuela Toledo',
    title: 'Evaluador Certificado Ley 21.659',
    email: 'auditor@factorprotege.cl',
    phone: '+56 9 6678 1234',
    zone: 'Terreno / Inspección In Situ',
    avatarIcon: '📝',
    badgeColor: 'bg-purple-500/10 text-purple-600 border-purple-200 dark:border-purple-900/40 dark:text-purple-400',
    accentColor: '#9333ea',
    description: 'Levantamiento de campo, evaluación de los 12 factores normativos (Res. 1820), inspección física DS 209, fotografías y redacción del informe técnico con IA.',
    responsibilities: [
      'Puntaje paramétrico de los 12 Factores Normativos y Nivel de Riesgo',
      'Levantamiento del Cuestionario de Vulnerabilidades Físicas DS 209',
      'Registro fotográfico de evidencias críticas y geolocalización GPS',
      'Generación del Estudio de Seguridad Técnico-Legal con IA Gemini',
      'Estampado de firma digital electrónica avanzada para visación'
    ],
    tasks: [
      {
        id: 'task-aud-1',
        role: 'consultant',
        title: 'Completar Evaluación de 12 Factores Normativos en terreno',
        description: 'Evaluar rubro, afluencia, efectivo, cualidades del bien y vías de escape con justificación técnica.',
        category: 'Técnica',
        priority: 'alta',
        status: 'en_proceso',
        dueDate: 'Hoy, 17:00 hrs',
        targetEntity: 'Sucursal Activa en Evaluación',
        actionKey: 'open_audit_flow'
      },
      {
        id: 'task-aud-2',
        role: 'consultant',
        title: 'Levantar evidencias fotográficas de puntos ciegos CCTV',
        description: 'Adjuntar registro de cámaras en accesos principales y áreas de almacenamiento de valores.',
        category: 'Técnica',
        priority: 'alta',
        status: 'pendiente',
        dueDate: 'Hoy, 18:30 hrs',
        targetEntity: 'Bóveda de Valores y Cajas',
        actionKey: 'open_ds209'
      },
      {
        id: 'task-aud-3',
        role: 'consultant',
        title: 'Generar Estudio de Seguridad Integrado con Gemini IA',
        description: 'Estructurar informe formal con fundamentación jurídica de la Ley 21.659 y plan de mitigación.',
        category: 'Técnica',
        priority: 'alta',
        status: 'pendiente',
        dueDate: 'Mañana, 09:00 hrs',
        targetEntity: 'Borrador Técnico Legal',
        actionKey: 'open_ai_report'
      },
      {
        id: 'task-aud-4',
        role: 'consultant',
        title: 'Firmar digitalmente y remitir informe a Supervisión',
        description: 'Firmar estudio finalizado con certificado digital y enviarlo a la bandeja de visación.',
        category: 'Administrativa',
        priority: 'media',
        status: 'pendiente',
        dueDate: 'Mañana, 11:00 hrs',
        targetEntity: 'Estudio de Seguridad Oficial',
        actionKey: 'open_ai_report'
      }
    ]
  },
  {
    id: 'authority',
    role: 'authority',
    name: 'Suboficial Mayor OS-10 (R) Patricio Alarcón',
    title: 'Fiscalizador / Inspector OS-10',
    email: 'autoridad@factorprotege.cl',
    phone: '+56 9 5543 9081',
    zone: 'Prefectura Central y Zonas Especiales',
    avatarIcon: '🏛️',
    badgeColor: 'bg-slate-700/10 text-slate-800 border-slate-300 dark:border-slate-700 dark:text-slate-300',
    accentColor: '#334155',
    description: 'Vista de fiscalización y cumplimiento de la Ley 21.659, verificación de clasificación de entidades obligadas, directivas de funcionamiento y acreditación.',
    responsibilities: [
      'Fiscalización del cumplimiento del DS 209 para entidades de alto riesgo',
      'Revisión del cálculo matemático de clasificación de riesgo',
      'Control de acreditación de vigilantes privados y guardias de seguridad OS-10',
      'Emisión de actas de inspección, recepción conforme o requerimientos',
      'Descarga de expedientes técnicos oficiales para registro institucional'
    ],
    tasks: [
      {
        id: 'task-aut-1',
        role: 'authority',
        title: 'Fiscalizar clasificación de entidad y puntaje de riesgo',
        description: 'Verificar si la entidad califica como Entidad Obligada conforme a la matriz paramétrica oficial.',
        category: 'Fiscalización',
        priority: 'alta',
        status: 'pendiente',
        dueDate: 'Hoy, 16:00 hrs',
        targetEntity: 'Centro de Distribución Quilicura',
        actionKey: 'open_audit_flow'
      },
      {
        id: 'task-aut-2',
        role: 'authority',
        title: 'Revisar acta de medidas mínimas de seguridad vigentes',
        description: 'Comprobar existencia de CCTV con respaldo 30 días, enlace a CENCO y pulsadores de pánico.',
        category: 'Fiscalización',
        priority: 'alta',
        status: 'en_proceso',
        dueDate: 'Mañana, 15:00 hrs',
        targetEntity: 'Sucursal Financiera Centro',
        actionKey: 'open_ds209'
      },
      {
        id: 'task-aut-3',
        role: 'authority',
        title: 'Descargar informe técnico oficial firmado digitalmente',
        description: 'Obtener copia en PDF con timbre y firma del auditor para archivo de la Prefectura.',
        category: 'Fiscalización',
        priority: 'media',
        status: 'pendiente',
        dueDate: 'Viernes, 12:00 hrs',
        targetEntity: 'Expediente N° 2026-089',
        actionKey: 'open_ai_report'
      }
    ]
  }
];

export const getProfileByRole = (role: string): SimulatedProfile => {
  return SIMULATED_PROFILES.find(p => p.role === role || p.id === role) || SIMULATED_PROFILES[0];
};
