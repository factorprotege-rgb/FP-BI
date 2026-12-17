import React, { useState } from 'react';
import { ExpedienteAdministrativo } from '../../types/spdRiskManagement';
import { 
  UNIDADES_CARABINEROS, 
  FUNCIONARIOS_DISPONIBLES, 
  JEFATURAS_DISPONIBLES,
  registrarAsignacionCarabinero,
  emitirInformeTecnico,
  visarInformeTecnico,
  devolverInformeTecnico,
  despacharOficioConductor,
  recepcionarOficioConductorSPD,
  guardarProyectoResolucion,
  emitirResolucionExenta,
  registrarNotificacionYCierre,
  buildInitialMatrizData
} from '../../services/spdRiskManagementService';
import { calculateScore } from '../../utils';

// ==========================================
// 1. MODAL NUEVA SOLICITUD EVALUACIÓN (SPD)
// ==========================================
export const ModalNuevaSolicitud: React.FC<{
  isOpen: boolean;
  onClose: () => void;
  onCreated: (nuevo: ExpedienteAdministrativo) => void;
  usuarioActual: string;
}> = ({ isOpen, onClose, onCreated, usuarioActual }) => {
  const [entidad, setEntidad] = useState('Comercial y Distribuidora Los Andes S.A.');
  const [rut, setRut] = useState('77.589.412-8');
  const [instalacion, setInstalacion] = useState('Centro Logístico Pudahuel Poniente - Bodega C');
  const [tipoInstalacion, setTipoInstalacion] = useState('Centro de Distribución y Almacenaje de Alto Valor');
  const [direccion, setDireccion] = useState('Camino San Pedro 1020, Bodega C');
  const [comuna, setComuna] = useState('Pudahuel');
  const [representanteLegal, setRepresentanteLegal] = useState('Rodrigo Astaburuaga V.');
  const [contactoEmail, setContactoEmail] = useState('seguridad@losandessa.cl');
  const [motivo, setMotivo] = useState('Evaluación técnica conforme al Art. 3 de la Ley N° 21.659 por almacenamiento de mercaderías tecnológicas de alto valor e inventario superior a 400.000 UF.');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const nuevoFolioNum = Math.floor(1000 + Math.random() * 9000);
    const folio = `EXP-2026-${nuevoFolioNum}`;
    const matrizData = buildInitialMatrizData(entidad, instalacion, direccion, comuna);
    const matrizResult = calculateScore(matrizData);

    const nuevo: ExpedienteAdministrativo = {
      id: `exp-2026-${nuevoFolioNum}`,
      folio,
      fechaCreacion: Date.now(),
      estado: 'solicitud_borrador',
      etapaActual: 'Solicitud SPD',
      responsableActual: {
        rol: 'Analista SPD',
        nombre: usuarioActual,
        unidad: 'División de Seguridad Privada SPD',
        accionPendiente: 'Revisar borrador de oficio de solicitud y registrar despacho a Carabineros.'
      },
      entidad,
      rut,
      instalacion,
      tipoInstalacion,
      direccion,
      comuna,
      region: 'Región Metropolitana de Santiago',
      representanteLegal,
      contactoEmail,
      motivo,
      unidadSolicitanteSPD: 'División de Seguridad Privada - Depto. Entidades Obligadas (SPD)',
      responsableSPD: usuarioActual,
      correoContactoSPD: 'fmorales@prevenciondeldelito.gov.cl',
      antecedentesAdjuntos: [
        'Memoria técnica perimetral y planos de emplazamiento',
        'Declaración jurada de valor de inventario y mercaderías',
        'Póliza de seguros contra robo'
      ],
      oficioSolicitud: {
        numero: `OF-SPD-2026-${Math.floor(200 + Math.random() * 800)}`,
        destinatario: 'Jefe del Departamento de Seguridad Privada de Carabineros de Chile',
        materia: 'Solicita levantamiento y aplicación de Matriz de Factores de Riesgo (Res. Ex. N° 1.820 SPD) a instalación que indica',
        cuerpo: `Por medio del presente, en el marco de la Ley N° 21.659, solicito a usted disponer la concurrencia de personal especializado para la aplicación de la Matriz de Factores de Riesgo de la Res. Ex. N° 1.820 SPD al establecimiento "${instalacion}", ubicado en ${direccion}, comuna de ${comuna}.`,
        despachado: false
      },
      unidadDestinataria: 'Departamento de Seguridad Privada (OS10)',
      historialAsignaciones: [],
      matrizData,
      matrizResult,
      aclaraciones: [],
      expedienteCerrado: false,
      historial: [
        {
          id: `h-${Date.now()}`,
          fecha: Date.now(),
          accion: 'Apertura de Expediente Administrativo',
          usuario: usuarioActual,
          rol: 'Analista SPD',
          detalle: `Se crea expediente ${folio} para evaluación técnica de la instalación "${instalacion}".`,
          icono: '📂'
        }
      ]
    };

    onCreated(nuevo);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#16191f]/60 backdrop-blur-xs p-4 overflow-y-auto">
      <div className="bg-[#ffffff] text-[#16191f] w-full max-w-2xl rounded-[12px] shadow-xl border border-[#dde0e6] overflow-hidden">
        <div className="bg-[#f3f4f6] px-6 py-4 border-b border-[#dde0e6] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-lg">🏛️</span>
            <div>
              <h3 className="font-display font-bold text-sm text-[#16191f]">
                Nueva Solicitud de Evaluación de Riesgo (SPD)
              </h3>
              <p className="text-xs text-[#454c58]">Ley N° 21.659 · Art. 3° y Resolución Exenta N° 1.820 SPD</p>
            </div>
          </div>
          <button onClick={onClose} className="text-[#454c58] hover:text-[#16191f] text-sm">✕</button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-bold text-[#16191f] mb-1">Entidad Jurídica (Razón Social)</label>
              <input
                type="text"
                value={entidad}
                onChange={e => setEntidad(e.target.value)}
                className="w-full px-3 py-2 border border-[#dde0e6] rounded-[6px] focus:outline-none focus:border-[#074ce0]"
                required
              />
            </div>
            <div>
              <label className="block font-bold text-[#16191f] mb-1">RUT Empresa</label>
              <input
                type="text"
                value={rut}
                onChange={e => setRut(e.target.value)}
                className="w-full px-3 py-2 border border-[#dde0e6] rounded-[6px] focus:outline-none focus:border-[#074ce0]"
                required
              />
            </div>
          </div>

          <div className="p-3 bg-blue-50/60 border border-blue-200 rounded-[8px]">
            <span className="block font-bold text-blue-950 mb-1">Distinción Entidad vs. Instalación Evaluada:</span>
            <p className="text-[11px] text-blue-900 mb-2">
              Una misma empresa jurídica puede contar con múltiples expedientes para distintos locales, bodegas o sucursales.
            </p>
            <div className="space-y-3">
              <div>
                <label className="block font-bold text-[#16191f] mb-1">Nombre Específico de la Instalación</label>
                <input
                  type="text"
                  value={instalacion}
                  onChange={e => setInstalacion(e.target.value)}
                  className="w-full px-3 py-2 bg-white border border-[#dde0e6] rounded-[6px] focus:outline-none focus:border-[#074ce0]"
                  required
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-[#16191f] mb-1">Dirección del Establecimiento</label>
                  <input
                    type="text"
                    value={direccion}
                    onChange={e => setDireccion(e.target.value)}
                    className="w-full px-3 py-2 bg-white border border-[#dde0e6] rounded-[6px] focus:outline-none focus:border-[#074ce0]"
                    required
                  />
                </div>
                <div>
                  <label className="block font-bold text-[#16191f] mb-1">Comuna</label>
                  <input
                    type="text"
                    value={comuna}
                    onChange={e => setComuna(e.target.value)}
                    className="w-full px-3 py-2 bg-white border border-[#dde0e6] rounded-[6px] focus:outline-none focus:border-[#074ce0]"
                    required
                  />
                </div>
              </div>
            </div>
          </div>

          <div>
            <label className="block font-bold text-[#16191f] mb-1">Motivo y Fundamentos de la Solicitud</label>
            <textarea
              rows={3}
              value={motivo}
              onChange={e => setMotivo(e.target.value)}
              className="w-full px-3 py-2 border border-[#dde0e6] rounded-[6px] focus:outline-none focus:border-[#074ce0]"
              required
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-bold text-[#16191f] mb-1">Representante Legal</label>
              <input
                type="text"
                value={representanteLegal}
                onChange={e => setRepresentanteLegal(e.target.value)}
                className="w-full px-3 py-2 border border-[#dde0e6] rounded-[6px] focus:outline-none focus:border-[#074ce0]"
              />
            </div>
            <div>
              <label className="block font-bold text-[#16191f] mb-1">Correo de Contacto</label>
              <input
                type="email"
                value={contactoEmail}
                onChange={e => setContactoEmail(e.target.value)}
                className="w-full px-3 py-2 border border-[#dde0e6] rounded-[6px] focus:outline-none focus:border-[#074ce0]"
              />
            </div>
          </div>

          <div className="pt-4 border-t border-[#dde0e6] flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 border border-[#dde0e6] text-[#454c58] rounded-[8px] hover:bg-[#f3f4f6]"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-[#074ce0] text-white font-semibold rounded-[8px] hover:bg-[#053ec0]"
            >
              Generar Expediente y Borrador de Oficio
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

// ==========================================
// 2. MODAL DERIVACIÓN Y ASIGNACIÓN (CARABINEROS)
// ==========================================
export const ModalDerivacionAsignacion: React.FC<{
  isOpen: boolean;
  onClose: () => void;
  expediente: ExpedienteAdministrativo;
  onUpdated: (exp: ExpedienteAdministrativo) => void;
  usuarioActual: string;
}> = ({ isOpen, onClose, expediente, onUpdated, usuarioActual }) => {
  const [unidad, setUnidad] = useState(expediente.unidadDerivada || UNIDADES_CARABINEROS[1]);
  const [funcionarioIndex, setFuncionarioIndex] = useState(0);
  const [jefaturaIndex, setJefaturaIndex] = useState(0);
  const [instrucciones, setInstrucciones] = useState(
    expediente.instruccionesAsignacion || 
    'Realizar visita inspectiva priorizando control perimetral, vías de acceso a autopistas y sistemas de CCTV.'
  );

  if (!isOpen) return null;

  const handleAsignar = (e: React.FormEvent) => {
    e.preventDefault();
    const func = FUNCIONARIOS_DISPONIBLES[funcionarioIndex];
    const jef = JEFATURAS_DISPONIBLES[jefaturaIndex];

    const updated = registrarAsignacionCarabinero(
      expediente.id,
      unidad,
      {
        nombre: func.nombre,
        grado: func.grado,
        placa: func.placa,
        dotacion: func.dotacion
      },
      jef,
      instrucciones,
      usuarioActual
    );

    onUpdated(updated);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#16191f]/60 backdrop-blur-xs p-4 overflow-y-auto">
      <div className="bg-[#ffffff] text-[#16191f] w-full max-w-xl rounded-[12px] shadow-xl border border-[#dde0e6] overflow-hidden">
        <div className="bg-[#f3f4f6] px-6 py-4 border-b border-[#dde0e6] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-lg">👮‍♂️</span>
            <div>
              <h3 className="font-display font-bold text-sm text-[#16191f]">
                Derivar Solicitud y Asignar Carabinero Evaluador
              </h3>
              <p className="text-xs text-[#454c58]">Expediente: {expediente.folio} · {expediente.instalacion}</p>
            </div>
          </div>
          <button onClick={onClose} className="text-[#454c58] hover:text-[#16191f] text-sm">✕</button>
        </div>

        <form onSubmit={handleAsignar} className="p-6 space-y-4 text-xs">
          <div>
            <label className="block font-bold text-[#16191f] mb-1">Unidad Territorial Responsable (Directorio Configurable)</label>
            <select
              value={unidad}
              onChange={e => setUnidad(e.target.value)}
              className="w-full px-3 py-2 border border-[#dde0e6] rounded-[6px] focus:outline-none focus:border-[#074ce0]"
            >
              {UNIDADES_CARABINEROS.map((u, i) => (
                <option key={i} value={u}>{u}</option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-bold text-[#16191f] mb-1">Carabinero Evaluador Asignado</label>
              <select
                value={funcionarioIndex}
                onChange={e => setFuncionarioIndex(Number(e.target.value))}
                className="w-full px-3 py-2 border border-[#dde0e6] rounded-[6px] focus:outline-none focus:border-[#074ce0]"
              >
                {FUNCIONARIOS_DISPONIBLES.map((f, i) => (
                  <option key={i} value={i}>
                    {f.grado} {f.nombre} (Placa {f.placa})
                  </option>
                ))}
              </select>
              <span className="block text-[11px] text-[#454c58] mt-1">
                Dotación: {FUNCIONARIOS_DISPONIBLES[funcionarioIndex].dotacion}
              </span>
            </div>

            <div>
              <label className="block font-bold text-[#16191f] mb-1">Jefatura Revisora / Visadora</label>
              <select
                value={jefaturaIndex}
                onChange={e => setJefaturaIndex(Number(e.target.value))}
                className="w-full px-3 py-2 border border-[#dde0e6] rounded-[6px] focus:outline-none focus:border-[#074ce0]"
              >
                {JEFATURAS_DISPONIBLES.map((j, i) => (
                  <option key={i} value={i}>
                    {j.grado} {j.nombre} ({j.cargo})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block font-bold text-[#16191f] mb-1">Instrucciones Específicas para la Visita de Terreno</label>
            <textarea
              rows={3}
              value={instrucciones}
              onChange={e => setInstrucciones(e.target.value)}
              className="w-full px-3 py-2 border border-[#dde0e6] rounded-[6px] focus:outline-none focus:border-[#074ce0]"
              required
            />
          </div>

          {expediente.historialAsignaciones.length > 0 && (
            <div className="p-3 bg-gray-50 border border-gray-200 rounded-[6px] text-[11px]">
              <span className="font-bold text-[#454c58] block mb-1">Historial de Asignaciones Anteriores:</span>
              <ul className="space-y-1 text-[#454c58]">
                {expediente.historialAsignaciones.map((h, i) => (
                  <li key={i}>
                    • {new Date(h.fecha).toLocaleDateString('es-CL')}: {h.funcionario} ({h.unidad}) por {h.asignadoPor}
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="pt-4 border-t border-[#dde0e6] flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 border border-[#dde0e6] text-[#454c58] rounded-[8px] hover:bg-[#f3f4f6]"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-emerald-700 text-white font-semibold rounded-[8px] hover:bg-emerald-800"
            >
              Guardar Asignación y Enviar a Bandeja de Terreno
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

// ==========================================
// 3. MODAL EMITIR INFORME TÉCNICO (EVALUADOR)
// ==========================================
export const ModalEmitirInforme: React.FC<{
  isOpen: boolean;
  onClose: () => void;
  expediente: ExpedienteAdministrativo;
  onUpdated: (exp: ExpedienteAdministrativo) => void;
  usuarioActual: string;
}> = ({ isOpen, onClose, expediente, onUpdated, usuarioActual }) => {
  const matrizResult = expediente.matrizResult || calculateScore(expediente.matrizData);
  const [resumenHallazgos, setResumenHallazgos] = useState(
    expediente.informeTecnico?.resumenHallazgos || 
    'Instalación perimetral con alta actividad logística. Se verifica presencia de 4 guardias acreditados por turno y CCTV en accesos principales. Se constata falta de iluminación rasante y vulnerabilidad en cierre perimetral norte colindante con sitio eriazo.'
  );
  const [medida1, setMedida1] = useState(expediente.informeTecnico?.medidasSugeridas?.[0] || 'Reforzar cerco perimetral sector norte con concertina doble y sensor de microondas.');
  const [medida2, setMedida2] = useState(expediente.informeTecnico?.medidasSugeridas?.[1] || 'Instalar luminarias LED rasantes en zona de andenes de carga de camiones.');
  const [medida3, setMedida3] = useState(expediente.informeTecnico?.medidasSugeridas?.[2] || 'Aumentar dotación a 6 guardias en turno nocturno por incremento de despacho de carga.');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const medidas = [medida1, medida2, medida3].filter(Boolean);
    const updated = emitirInformeTecnico(
      expediente.id,
      resumenHallazgos,
      medidas,
      [],
      usuarioActual
    );
    onUpdated(updated);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#16191f]/60 backdrop-blur-xs p-4 overflow-y-auto">
      <div className="bg-[#ffffff] text-[#16191f] w-full max-w-2xl rounded-[12px] shadow-xl border border-[#dde0e6] overflow-hidden">
        <div className="bg-[#f3f4f6] px-6 py-4 border-b border-[#dde0e6] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-lg">📋</span>
            <div>
              <h3 className="font-display font-bold text-sm text-[#16191f]">
                Elaborar Informe Técnico de Terreno (Carabineros)
              </h3>
              <p className="text-xs text-[#454c58]">Puntaje Técnico Matriz Res. Ex. 1820: {matrizResult.score.toFixed(2)} pts ({matrizResult.classification})</p>
            </div>
          </div>
          <button onClick={onClose} className="text-[#454c58] hover:text-[#16191f] text-sm">✕</button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4 text-xs">
          <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-[8px] flex justify-between items-center">
            <div>
              <span className="block font-bold text-emerald-950">Datos Vinculados de la Matriz Res. Ex. 1820:</span>
              <span className="text-emerald-900">
                Puntaje {matrizResult.score.toFixed(2)}/10 · Nivel de Riesgo {matrizResult.classification.toUpperCase()}
              </span>
            </div>
            <span className="text-[11px] font-mono text-emerald-800 bg-emerald-100 px-2 py-1 rounded-[4px]">
              Evaluador: {expediente.carabineroAsignado?.nombre || usuarioActual}
            </span>
          </div>

          <div>
            <label className="block font-bold text-[#16191f] mb-1">Resumen de Hallazgos y Vulnerabilidades en Terreno</label>
            <textarea
              rows={4}
              value={resumenHallazgos}
              onChange={e => setResumenHallazgos(e.target.value)}
              className="w-full px-3 py-2 border border-[#dde0e6] rounded-[6px] focus:outline-none focus:border-[#074ce0]"
              required
            />
          </div>

          <div className="space-y-2">
            <label className="block font-bold text-[#16191f]">Medidas Técnicas Exigibles / Recomendadas</label>
            <input
              type="text"
              value={medida1}
              onChange={e => setMedida1(e.target.value)}
              className="w-full px-3 py-2 border border-[#dde0e6] rounded-[6px]"
              placeholder="Medida 1..."
            />
            <input
              type="text"
              value={medida2}
              onChange={e => setMedida2(e.target.value)}
              className="w-full px-3 py-2 border border-[#dde0e6] rounded-[6px]"
              placeholder="Medida 2..."
            />
            <input
              type="text"
              value={medida3}
              onChange={e => setMedida3(e.target.value)}
              className="w-full px-3 py-2 border border-[#dde0e6] rounded-[6px]"
              placeholder="Medida 3..."
            />
          </div>

          <div className="pt-4 border-t border-[#dde0e6] flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 border border-[#dde0e6] text-[#454c58] rounded-[8px] hover:bg-[#f3f4f6]"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-emerald-700 text-white font-semibold rounded-[8px] hover:bg-emerald-800"
            >
              Emitir y Remitir a Visación de Jefatura
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

// ==========================================
// 4. MODAL VISACIÓN O DEVOLUCIÓN (JEFATURA)
// ==========================================
export const ModalVisacion: React.FC<{
  isOpen: boolean;
  onClose: () => void;
  expediente: ExpedienteAdministrativo;
  onUpdated: (exp: ExpedienteAdministrativo) => void;
  usuarioActual: string;
}> = ({ isOpen, onClose, expediente, onUpdated, usuarioActual }) => {
  const [accion, setAccion] = useState<'visar' | 'devolver'>('visar');
  const [motivoDevolucion, setMotivoDevolucion] = useState(
    'Falta profundizar en la verificación de antecedentes de las rutas de escape inmediatas hacia Costanera Norte y detallar el horario de mayor vulnerabilidad de carga.'
  );

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (accion === 'visar') {
      const updated = visarInformeTecnico(expediente.id, usuarioActual);
      onUpdated(updated);
    } else {
      const updated = devolverInformeTecnico(expediente.id, motivoDevolucion, usuarioActual);
      onUpdated(updated);
    }
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#16191f]/60 backdrop-blur-xs p-4 overflow-y-auto">
      <div className="bg-[#ffffff] text-[#16191f] w-full max-w-xl rounded-[12px] shadow-xl border border-[#dde0e6] overflow-hidden">
        <div className="bg-[#f3f4f6] px-6 py-4 border-b border-[#dde0e6] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-lg">⚖️</span>
            <div>
              <h3 className="font-display font-bold text-sm text-[#16191f]">
                Visación de Informe Técnico Pericial
              </h3>
              <p className="text-xs text-[#454c58]">{expediente.informeTecnico?.numero} · Evaluador: {expediente.informeTecnico?.evaluadorNombre}</p>
            </div>
          </div>
          <button onClick={onClose} className="text-[#454c58] hover:text-[#16191f] text-sm">✕</button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4 text-xs">
          <div className="space-y-2">
            <label className="block font-bold text-[#16191f]">Decisión de Jefatura</label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setAccion('visar')}
                className={`p-3 rounded-[8px] border text-left flex items-center gap-2.5 transition-all ${
                  accion === 'visar'
                    ? 'border-emerald-600 bg-emerald-50 text-emerald-900 font-bold ring-2 ring-emerald-500/20'
                    : 'border-[#dde0e6] hover:bg-[#f3f4f6] text-[#454c58]'
                }`}
              >
                <span className="text-xl">✅</span>
                <div>
                  <span className="block text-xs">Visar y Aprobar Informe</span>
                  <span className="block text-[10px] text-[#454c58]">Crea versión inmutable y borrador de oficio</span>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setAccion('devolver')}
                className={`p-3 rounded-[8px] border text-left flex items-center gap-2.5 transition-all ${
                  accion === 'devolver'
                    ? 'border-amber-600 bg-amber-50 text-amber-900 font-bold ring-2 ring-amber-500/20'
                    : 'border-[#dde0e6] hover:bg-[#f3f4f6] text-[#454c58]'
                }`}
              >
                <span className="text-xl">↩️</span>
                <div>
                  <span className="block text-xs">Devolver con Observaciones</span>
                  <span className="block text-[10px] text-[#454c58]">Evaluador recibe motivo para corrección</span>
                </div>
              </button>
            </div>
          </div>

          {accion === 'visar' ? (
            <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-[8px] text-emerald-950 text-xs">
              <p className="font-bold mb-1">Efectos de la Visación:</p>
              <ul className="list-disc pl-5 space-y-1 text-[11px] text-emerald-900">
                <li>Se registrará sello y firma de visación de la Jefatura.</li>
                <li>Se guardará un hash inmutable de la Matriz Res. Ex. 1820 para garantizar inalterabilidad pericial.</li>
                <li>Se generará automáticamente el borrador de Oficio Conductor de Carabineros dirigido a la SPD.</li>
              </ul>
            </div>
          ) : (
            <div>
              <label className="block font-bold text-[#16191f] mb-1">Motivo Detallado de Devolución para el Carabinero Evaluador</label>
              <textarea
                rows={3}
                value={motivoDevolucion}
                onChange={e => setMotivoDevolucion(e.target.value)}
                className="w-full px-3 py-2 border border-amber-300 rounded-[6px] focus:outline-none focus:border-amber-600 bg-amber-50/30"
                required
              />
            </div>
          )}

          <div className="pt-4 border-t border-[#dde0e6] flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 border border-[#dde0e6] text-[#454c58] rounded-[8px] hover:bg-[#f3f4f6]"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className={`px-4 py-2 text-white font-semibold rounded-[8px] ${
                accion === 'visar' ? 'bg-emerald-700 hover:bg-emerald-800' : 'bg-amber-600 hover:bg-amber-700'
              }`}
            >
              {accion === 'visar' ? 'Confirmar Visación Oficial' : 'Devolver Informe al Evaluador'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

// ==========================================
// 5. MODAL PROYECTO RESOLUCIÓN EXENTA (SPD)
// ==========================================
export const ModalResolucionSPD: React.FC<{
  isOpen: boolean;
  onClose: () => void;
  expediente: ExpedienteAdministrativo;
  onUpdated: (exp: ExpedienteAdministrativo) => void;
  usuarioActual: string;
}> = ({ isOpen, onClose, expediente, onUpdated, usuarioActual }) => {
  const scoreMatriz = expediente.informeTecnico?.puntajeTotal || expediente.matrizResult?.score || 7.2;
  const nivelMatriz = expediente.informeTecnico?.nivelRiesgo || (expediente.matrizResult?.classification as any) || 'Alto';

  const [nivelAutoridad, setNivelAutoridad] = useState<'Bajo' | 'Medio' | 'Alto' | 'Crítico'>(
    expediente.resolucionExenta?.nivelRiesgoAutoridad || nivelMatriz
  );
  const [calidadObligada, setCalidadObligada] = useState<boolean>(
    expediente.resolucionExenta ? expediente.resolucionExenta.calidadEntidadObligada : true
  );
  const [fundamentacion, setFundamentacion] = useState(
    expediente.resolucionExenta?.fundamentacionAutoridad ||
    `Conforme al resultado de la Matriz de Factores de Riesgo (Res. Ex. 1820 SPD), el valor de los activos custodiados que excede las 500.000 UF y la ubicación estratégica en nodo de transporte logístico, la instalación reviste una condición de exposición delictual severa que justifica plenamente su calificación como Entidad Obligada a adoptar medidas de seguridad privada.`
  );
  const [justificacionDiscrepancia, setJustificacionDiscrepancia] = useState(
    expediente.resolucionExenta?.justificacionDiferenciaTecnica || ''
  );
  const [medida1, setMedida1] = useState(expediente.resolucionExenta?.medidasObligatorias?.[0] || 'Presentación de Estudio de Seguridad Privada actualizado dentro de 60 días corridos.');
  const [medida2, setMedida2] = useState(expediente.resolucionExenta?.medidasObligatorias?.[1] || 'Implementación de sistema CCTV con grabación ininterrumpida de al menos 30 días y analítica de placas patentes.');
  const [medida3, setMedida3] = useState(expediente.resolucionExenta?.medidasObligatorias?.[2] || 'Mantención obligatoria de dotación mínima de guardias certificados por turno en accesos.');
  const [emitirDirecto, setEmitirDirecto] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  if (!isOpen) return null;

  const handleGuardar = (e: React.FormEvent) => {
    e.preventDefault();

    if (nivelAutoridad !== nivelMatriz && !justificacionDiscrepancia.trim()) {
      setErrorMsg('Debe fundamentar obligatoriamente la discrepancia entre el puntaje técnico de la Matriz Res. Ex. 1820 y el nivel de riesgo determinado por la autoridad.');
      return;
    }
    setErrorMsg('');

    const medidas = [medida1, medida2, medida3].filter(Boolean);
    let updated = guardarProyectoResolucion(
      expediente.id,
      nivelAutoridad,
      calidadObligada,
      fundamentacion,
      justificacionDiscrepancia,
      medidas,
      60,
      usuarioActual
    );

    if (emitirDirecto) {
      const numRes = `RES-EX-2026-${Math.floor(1000 + Math.random() * 9000)}`;
      updated = emitirResolucionExenta(expediente.id, numRes, usuarioActual);
    }

    onUpdated(updated);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#16191f]/60 backdrop-blur-xs p-4 overflow-y-auto">
      <div className="bg-[#ffffff] text-[#16191f] w-full max-w-2xl rounded-[12px] shadow-xl border border-[#dde0e6] overflow-hidden">
        <div className="bg-[#f3f4f6] px-6 py-4 border-b border-[#dde0e6] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-lg">⚖️</span>
            <div>
              <h3 className="font-display font-bold text-sm text-[#16191f]">
                Proyecto de Resolución Exenta (SPD · Ley 21.659)
              </h3>
              <p className="text-xs text-[#454c58]">{expediente.instalacion} · Expediente: {expediente.folio}</p>
            </div>
          </div>
          <button onClick={onClose} className="text-[#454c58] hover:text-[#16191f] text-sm">✕</button>
        </div>

        <form onSubmit={handleGuardar} className="p-6 space-y-4 text-xs">
          {errorMsg && (
            <div className="p-3 bg-red-50 border border-red-300 text-red-900 rounded-[8px] flex items-center gap-2">
              <span className="text-base">⚠️</span>
              <span className="font-medium">{errorMsg}</span>
            </div>
          )}

          {/* Comparison Panel */}
          <div className="p-3 bg-gray-50 border border-[#dde0e6] rounded-[8px] grid grid-cols-2 gap-4">
            <div>
              <span className="block font-bold text-[#454c58] uppercase text-[10px]">Resultado Técnico Matriz Res. 1820:</span>
              <span className="text-sm font-bold text-[#16191f]">
                {scoreMatriz.toFixed(2)} pts — Riesgo {nivelMatriz.toUpperCase()}
              </span>
            </div>
            <div>
              <label className="block font-bold text-[#074ce0] uppercase text-[10px] mb-1">
                Nivel Determinado por la Autoridad SPD:
              </label>
              <select
                value={nivelAutoridad}
                onChange={e => setNivelAutoridad(e.target.value as any)}
                className="w-full px-2.5 py-1.5 border border-[#dde0e6] rounded-[6px] bg-white font-semibold text-xs"
              >
                <option value="Bajo">Bajo</option>
                <option value="Medio">Medio</option>
                <option value="Alto">Alto</option>
                <option value="Crítico">Crítico</option>
              </select>
            </div>
          </div>

          {/* Justification of Technical Difference if applies */}
          {nivelAutoridad !== nivelMatriz && (
            <div className="p-3 bg-amber-50 border border-amber-300 rounded-[8px] space-y-1">
              <label className="block font-bold text-amber-900 text-xs">
                Justificación Obligatoria de Discrepancia Técnica:
              </label>
              <p className="text-[11px] text-amber-800">
                La ley exige fundamentar cualquier discrepancia entre el cálculo objetivo de la Matriz y la calificación final de la Autoridad.
              </p>
              <textarea
                rows={2}
                value={justificacionDiscrepancia}
                onChange={e => setJustificacionDiscrepancia(e.target.value)}
                className="w-full px-3 py-2 border border-amber-400 rounded-[6px] bg-white"
                placeholder="Fundamente las circunstancias excepcionales de orden público o entorno..."
                required
              />
            </div>
          )}

          <div>
            <label className="block font-bold text-[#16191f] mb-1">Pronunciamiento sobre Entidad Obligada (Art. 3 Ley 21.659)</label>
            <div className="flex gap-4">
              <label className="flex items-center gap-2 cursor-pointer font-semibold">
                <input
                  type="radio"
                  name="calidad"
                  checked={calidadObligada}
                  onChange={() => setCalidadObligada(true)}
                  className="text-[#074ce0]"
                />
                <span>Declarar ENTIDAD OBLIGADA a Medidas de Seguridad Privada</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer text-[#454c58]">
                <input
                  type="radio"
                  name="calidad"
                  checked={!calidadObligada}
                  onChange={() => setCalidadObligada(false)}
                  className="text-[#074ce0]"
                />
                <span>No obligada</span>
              </label>
            </div>
          </div>

          <div>
            <label className="block font-bold text-[#16191f] mb-1">Fundamentos Jurídicos y de Mérito</label>
            <textarea
              rows={3}
              value={fundamentacion}
              onChange={e => setFundamentacion(e.target.value)}
              className="w-full px-3 py-2 border border-[#dde0e6] rounded-[6px] focus:outline-none focus:border-[#074ce0]"
              required
            />
          </div>

          {calidadObligada && (
            <div className="space-y-2">
              <label className="block font-bold text-[#16191f]">Medidas de Seguridad Exigibles y Plazo de Estudio</label>
              <input
                type="text"
                value={medida1}
                onChange={e => setMedida1(e.target.value)}
                className="w-full px-3 py-2 border border-[#dde0e6] rounded-[6px]"
              />
              <input
                type="text"
                value={medida2}
                onChange={e => setMedida2(e.target.value)}
                className="w-full px-3 py-2 border border-[#dde0e6] rounded-[6px]"
              />
              <input
                type="text"
                value={medida3}
                onChange={e => setMedida3(e.target.value)}
                className="w-full px-3 py-2 border border-[#dde0e6] rounded-[6px]"
              />
            </div>
          )}

          <div className="p-3 bg-blue-50/50 border border-blue-200 rounded-[8px] flex items-center gap-3">
            <input
              type="checkbox"
              id="emitirCheck"
              checked={emitirDirecto}
              onChange={e => setEmitirDirecto(e.target.checked)}
              className="w-4 h-4 text-[#074ce0]"
            />
            <label htmlFor="emitirCheck" className="text-xs text-blue-950 font-medium cursor-pointer">
              <strong>Aprobar y Emitir Resolución Exenta Oficial Inmediatamente</strong> (asigna N° de Resolución Exenta oficial de demostración y habilita notificación).
            </label>
          </div>

          <div className="pt-4 border-t border-[#dde0e6] flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 border border-[#dde0e6] text-[#454c58] rounded-[8px] hover:bg-[#f3f4f6]"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-[#074ce0] text-white font-semibold rounded-[8px] hover:bg-[#053ec0]"
            >
              {emitirDirecto ? 'Aprobar y Emitir Resolución Exenta' : 'Guardar Proyecto de Resolución'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

// ==========================================
// 6. MODAL NOTIFICACIÓN Y CIERRE (SPD)
// ==========================================
export const ModalNotificacion: React.FC<{
  isOpen: boolean;
  onClose: () => void;
  expediente: ExpedienteAdministrativo;
  onUpdated: (exp: ExpedienteAdministrativo) => void;
  usuarioActual: string;
}> = ({ isOpen, onClose, expediente, onUpdated, usuarioActual }) => {
  const [destinatario, setDestinatario] = useState(
    `${expediente.representanteLegal || 'Representante Legal'} (${expediente.contactoEmail || 'correo@empresa.cl'})`
  );
  const [medio, setMedio] = useState<'Correo Electrónico Certificado (Ley 19.880)' | 'Carta Certificada' | 'Notificación Personal por Ministro de Fe'>(
    'Correo Electrónico Certificado (Ley 19.880)'
  );
  const [constanciaNumero, setConstanciaNumero] = useState(`CERT-NOTIF-2026-${Math.floor(10000 + Math.random() * 90000)}`);
  const [observaciones, setObservaciones] = useState('Notificación electrónica practicada con acuse de recibo y constancia digital.');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const updated = registrarNotificacionYCierre(
      expediente.id,
      destinatario,
      medio,
      constanciaNumero,
      observaciones,
      usuarioActual
    );
    onUpdated(updated);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#16191f]/60 backdrop-blur-xs p-4 overflow-y-auto">
      <div className="bg-[#ffffff] text-[#16191f] w-full max-w-lg rounded-[12px] shadow-xl border border-[#dde0e6] overflow-hidden">
        <div className="bg-[#f3f4f6] px-6 py-4 border-b border-[#dde0e6] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-lg">🔒</span>
            <div>
              <h3 className="font-display font-bold text-sm text-[#16191f]">
                Notificación Oficial y Cierre de Expediente
              </h3>
              <p className="text-xs text-[#454c58]">Resolución Exenta N° {expediente.resolucionExenta?.numero || 'S/N'}</p>
            </div>
          </div>
          <button onClick={onClose} className="text-[#454c58] hover:text-[#16191f] text-sm">✕</button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4 text-xs">
          <div>
            <label className="block font-bold text-[#16191f] mb-1">Destinatario Notificado</label>
            <input
              type="text"
              value={destinatario}
              onChange={e => setDestinatario(e.target.value)}
              className="w-full px-3 py-2 border border-[#dde0e6] rounded-[6px] focus:outline-none focus:border-[#074ce0]"
              required
            />
          </div>

          <div>
            <label className="block font-bold text-[#16191f] mb-1">Medio Legal de Notificación</label>
            <select
              value={medio}
              onChange={e => setMedio(e.target.value as any)}
              className="w-full px-3 py-2 border border-[#dde0e6] rounded-[6px] focus:outline-none focus:border-[#074ce0]"
            >
              <option value="Correo Electrónico Certificado (Ley 19.880)">Correo Electrónico Certificado (Ley 19.880)</option>
              <option value="Carta Certificada">Carta Certificada</option>
              <option value="Notificación Personal por Ministro de Fe">Notificación Personal por Ministro de Fe</option>
            </select>
          </div>

          <div>
            <label className="block font-bold text-[#16191f] mb-1">Número de Constancia / Certificado</label>
            <input
              type="text"
              value={constanciaNumero}
              onChange={e => setConstanciaNumero(e.target.value)}
              className="w-full px-3 py-2 border border-[#dde0e6] rounded-[6px] font-mono"
              required
            />
          </div>

          <div>
            <label className="block font-bold text-[#16191f] mb-1">Observaciones de Constancia</label>
            <textarea
              rows={2}
              value={observaciones}
              onChange={e => setObservaciones(e.target.value)}
              className="w-full px-3 py-2 border border-[#dde0e6] rounded-[6px]"
            />
          </div>

          <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-[8px] text-[11px] text-emerald-950">
            Al registrar la notificación, el expediente pasará a estado <strong>Notificado y Cerrado</strong> y se archivará formalmente en el Registro Nacional de Entidades Obligadas.
          </div>

          <div className="pt-4 border-t border-[#dde0e6] flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 border border-[#dde0e6] text-[#454c58] rounded-[8px] hover:bg-[#f3f4f6]"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-emerald-700 text-white font-semibold rounded-[8px] hover:bg-emerald-800"
            >
              Confirmar Notificación y Cerrar Expediente
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
