import React, { useState } from 'react';
import { 
  ExpedienteAdministrativo, 
  DemoProfileRole 
} from '../../types/spdRiskManagement';
import { 
  DEMO_PROFILES,
  registrarDespachoSolicitud,
  recepcionarOficioConductorSPD,
  despacharOficioConductor,
  agregarAclaracion,
  responderAclaracion
} from '../../services/spdRiskManagementService';
import { INDICATORS, WEIGHTS } from '../../constants';

interface Props {
  expediente: ExpedienteAdministrativo;
  perfilActivo: DemoProfileRole;
  onBack: () => void;
  onUpdated: (exp: ExpedienteAdministrativo) => void;
  onOpenDocumentViewer: (tipo: 'oficio_solicitud' | 'informe_tecnico' | 'oficio_conductor' | 'resolucion_exenta' | 'notificacion') => void;
  onOpenAsignarModal: () => void;
  onOpenInformeModal: () => void;
  onOpenVisacionModal: () => void;
  onOpenResolucionModal: () => void;
  onOpenNotificacionModal: () => void;
  onAbrirMatrizRiesgo: () => void;
}

type TabFicha = 'resumen' | 'matriz' | 'documentos' | 'aclaraciones' | 'historial';

export const SPDFichaExpediente: React.FC<Props> = ({
  expediente,
  perfilActivo,
  onBack,
  onUpdated,
  onOpenDocumentViewer,
  onOpenAsignarModal,
  onOpenInformeModal,
  onOpenVisacionModal,
  onOpenResolucionModal,
  onOpenNotificacionModal,
  onAbrirMatrizRiesgo
}) => {
  const [activeTab, setActiveTab] = useState<TabFicha>('resumen');
  const perfil = DEMO_PROFILES[perfilActivo];

  // Aclaracion form state
  const [mostrarFormAclaracion, setMostrarFormAclaracion] = useState(false);
  const [preguntaAclaracion, setPreguntaAclaracion] = useState('');
  const [destinatarioAclaracion, setDestinatarioAclaracion] = useState('Jefatura Departamento de Seguridad Privada');
  const [respuestaTemp, setRespuestaTemp] = useState<Record<string, string>>({});

  const scoreMatriz = expediente.informeTecnico?.puntajeTotal || expediente.matrizResult?.score || 0;
  const nivelMatriz = expediente.informeTecnico?.nivelRiesgo || expediente.matrizResult?.classification || 'Medio';

  // Quick Action handlers
  const handleDespacharSolicitud = () => {
    const updated = registrarDespachoSolicitud(expediente.id, perfil.nombre);
    onUpdated(updated);
  };

  const handleDespacharOficioConductor = () => {
    const updated = despacharOficioConductor(expediente.id, perfil.nombre);
    onUpdated(updated);
  };

  const handleRecepcionarSPD = () => {
    const updated = recepcionarOficioConductorSPD(expediente.id, perfil.nombre);
    onUpdated(updated);
  };

  const handleEnviarAclaracion = (e: React.FormEvent) => {
    e.preventDefault();
    if (!preguntaAclaracion.trim()) return;
    const updated = agregarAclaracion(
      expediente.id,
      preguntaAclaracion,
      destinatarioAclaracion,
      perfil.nombre
    );
    onUpdated(updated);
    setPreguntaAclaracion('');
    setMostrarFormAclaracion(false);
  };

  const handleResponderAclaracion = (aclaracionId: string) => {
    const resp = respuestaTemp[aclaracionId];
    if (!resp || !resp.trim()) return;
    const updated = responderAclaracion(expediente.id, aclaracionId, resp, perfil.nombre);
    onUpdated(updated);
  };

  return (
    <div className="space-y-6">
      
      {/* Top Breadcrumb & Navigation */}
      <div className="flex items-center justify-between">
        <button
          onClick={onBack}
          className="flex items-center gap-1.5 text-xs font-semibold text-[#074ce0] hover:underline"
        >
          <span>← Volver a la Bandeja de Trabajo</span>
        </button>

        <div className="flex items-center gap-2">
          <span className="text-xs text-[#454c58]">Actuando como:</span>
          <span className="text-xs font-bold text-[#16191f] flex items-center gap-1">
            <span>{perfil.avatarIcon}</span>
            <span>{perfil.nombre}</span>
            <span className="text-[10px] text-[#454c58] font-mono">({perfil.cargo})</span>
          </span>
        </div>
      </div>

      {/* HEADER: IMMEDIATE STAGE, ACTOR & ACTION READING */}
      <div className="bg-[#ffffff] border border-[#dde0e6] rounded-[12px] p-6 shadow-xs space-y-5">
        
        {/* Top Folio and Stage Row */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#dde0e6] pb-4">
          <div>
            <div className="flex items-center gap-2.5 flex-wrap">
              <span className="font-mono text-base font-extrabold text-[#074ce0] bg-[#074ce0]/10 px-2.5 py-1 rounded-[6px]">
                {expediente.folio}
              </span>
              <span className="text-xs text-[#454c58]">·</span>
              <span className="text-xs font-bold text-[#16191f] uppercase tracking-wider font-mono">
                {expediente.tipoInstalacion}
              </span>
              <span className="text-xs text-[#454c58]">·</span>
              <span className="text-xs text-[#454c58]">
                Iniciado: {new Date(expediente.fechaCreacion).toLocaleDateString('es-CL')}
              </span>
            </div>

            <h1 className="font-display font-extrabold text-xl sm:text-2xl text-[#16191f] mt-2">
              {expediente.instalacion}
            </h1>
            <p className="text-xs text-[#454c58] mt-0.5">
              Entidad Jurídica: <strong className="text-[#16191f]">{expediente.entidad}</strong> · RUT: {expediente.rut} · {expediente.direccion}, {expediente.comuna}
            </p>
          </div>

          {/* Current Stage Badge */}
          <div className="text-right shrink-0">
            <span className="block text-[10px] uppercase tracking-wider text-[#454c58] font-bold">Etapa Procesal del Caso</span>
            <span className="inline-block mt-1 px-3 py-1 bg-[#16191f] text-white font-display font-bold text-xs rounded-[6px] shadow-2xs">
              {expediente.etapaActual}
            </span>
            <span className="block text-[11px] text-[#454c58] mt-1 font-mono">
              Estado: {expediente.estado.replace(/_/g, ' ').toUpperCase()}
            </span>
          </div>
        </div>

        {/* Immediate Callout: Who must act & What action is needed */}
        <div className="p-4 bg-amber-50/70 border border-amber-200 rounded-[10px] flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-600 animate-pulse"></span>
              <span className="text-xs font-bold text-amber-950 uppercase tracking-wide">
                Responsable Actual: {expediente.responsableActual.nombre} ({expediente.responsableActual.unidad})
              </span>
            </div>
            <p className="text-xs text-amber-900 font-medium pl-4.5 leading-relaxed">
              <strong>Próxima Acción:</strong> {expediente.responsableActual.accionPendiente}
            </p>
          </div>

          {/* Contextual Action Buttons */}
          <div className="flex items-center gap-2 shrink-0 flex-wrap justify-end">
            
            {/* SPD Solicitante dispatch button */}
            {perfilActivo === 'spd_solicitante' && expediente.estado === 'solicitud_borrador' && (
              <button
                onClick={handleDespacharSolicitud}
                className="px-4 py-2 bg-[#074ce0] text-white text-xs font-semibold rounded-[8px] hover:bg-[#053ec0] transition-colors shadow-xs"
              >
                📤 Despachar Oficio a Carabineros
              </button>
            )}

            {/* Jefatura Carabineros assign button */}
            {perfilActivo === 'carabineros_jefatura' && (expediente.estado === 'solicitud_despachada' || expediente.estado === 'asignada_unidad') && (
              <button
                onClick={onOpenAsignarModal}
                className="px-4 py-2 bg-emerald-700 text-white text-xs font-semibold rounded-[8px] hover:bg-emerald-800 transition-colors shadow-xs"
              >
                👮 Asignar Carabinero Evaluador
              </button>
            )}

            {/* Carabinero Evaluador: Open Matrix Button */}
            {(perfilActivo === 'carabinero_evaluador' || perfilActivo === 'carabineros_jefatura' || perfilActivo === 'spd_solicitante' || perfilActivo === 'spd_resolutora') && (
              <button
                onClick={onAbrirMatrizRiesgo}
                className="px-4 py-2 bg-[#ffffff] border-2 border-[#074ce0] text-[#074ce0] text-xs font-bold rounded-[8px] hover:bg-[#074ce0]/5 transition-colors shadow-xs flex items-center gap-1.5"
              >
                <span>📝</span>
                <span>Abrir matriz de riesgo (Res. 1820)</span>
              </button>
            )}

            {/* Carabinero Evaluador: Generate Technical Report */}
            {perfilActivo === 'carabinero_evaluador' && (expediente.estado === 'asignada_unidad' || expediente.estado === 'en_levantamiento' || expediente.estado === 'informe_devuelto') && (
              <button
                onClick={onOpenInformeModal}
                className="px-4 py-2 bg-emerald-700 text-white text-xs font-semibold rounded-[8px] hover:bg-emerald-800 transition-colors shadow-xs"
              >
                📋 Generar / Emitir Informe Técnico
              </button>
            )}

            {/* Jefatura Carabineros: Visa or Return Report */}
            {perfilActivo === 'carabineros_jefatura' && expediente.estado === 'informe_emitido' && (
              <button
                onClick={onOpenVisacionModal}
                className="px-4 py-2 bg-emerald-700 text-white text-xs font-semibold rounded-[8px] hover:bg-emerald-800 transition-colors shadow-xs"
              >
                ⚖️ Visar Informe / Devolver
              </button>
            )}

            {/* Jefatura Carabineros: Dispatch Conductor Official Letter */}
            {perfilActivo === 'carabineros_jefatura' && expediente.estado === 'informe_visado' && (
              <button
                onClick={handleDespacharOficioConductor}
                className="px-4 py-2 bg-emerald-800 text-white text-xs font-semibold rounded-[8px] hover:bg-emerald-900 transition-colors shadow-xs"
              >
                📬 Despachar Oficio Conductor a SPD
              </button>
            )}

            {/* SPD: Reception of response letter */}
            {(perfilActivo === 'spd_solicitante' || perfilActivo === 'spd_resolutora') && expediente.estado === 'oficio_conductor_despachado' && (
              <>
                <button
                  onClick={handleRecepcionarSPD}
                  className="px-4 py-2 bg-[#ffffff] border-2 border-[#074ce0] text-[#074ce0] text-xs font-bold rounded-[8px] hover:bg-[#074ce0]/5 transition-colors shadow-xs"
                >
                  📥 Registrar Recepción en SPD
                </button>
                <button
                  onClick={() => {
                    if (!expediente.oficioConductor?.recepcionadoSPD) {
                      handleRecepcionarSPD();
                    }
                    onOpenResolucionModal();
                  }}
                  className="px-4 py-2 bg-[#074ce0] text-white text-xs font-semibold rounded-[8px] hover:bg-[#053ec0] transition-colors shadow-xs"
                >
                  📜 Preparar Proyecto de Resolución Exenta
                </button>
              </>
            )}

            {/* SPD Resolutora / Analista: Prepare / Emit Resolution */}
            {(perfilActivo === 'spd_resolutora' || perfilActivo === 'spd_solicitante') && (expediente.estado === 'en_analisis_spd' || expediente.estado === 'resolucion_borrador') && (
              <button
                onClick={onOpenResolucionModal}
                className="px-4 py-2 bg-[#074ce0] text-white text-xs font-semibold rounded-[8px] hover:bg-[#053ec0] transition-colors shadow-xs"
              >
                📜 Preparar / Emitir Resolución Exenta
              </button>
            )}

            {/* SPD Resolutora / Analista: Notify and Close */}
            {expediente.estado === 'resolucion_emitida' && (
              <button
                onClick={onOpenNotificacionModal}
                className="px-4 py-2 bg-emerald-700 text-white text-xs font-semibold rounded-[8px] hover:bg-emerald-800 transition-colors shadow-xs"
              >
                🔒 Registrar Notificación y Cerrar Expediente
              </button>
            )}

          </div>
        </div>

      </div>

      {/* TABS NAVIGATION */}
      <div className="border-b border-[#dde0e6] flex items-center gap-1 overflow-x-auto text-xs font-semibold">
        {[
          { id: 'resumen', label: '1. Expediente y Resumen', icon: '🏢' },
          { id: 'matriz', label: '2. Matriz Res. Ex. 1820', icon: '📝' },
          { id: 'documentos', label: '3. Documentos Oficiales', icon: '📂' },
          { id: 'aclaraciones', label: `4. Aclaraciones (${expediente.aclaraciones.length})`, icon: '💬' },
          { id: 'historial', label: `5. Historial Cronológico (${expediente.historial.length})`, icon: '⏱️' }
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`flex items-center gap-1.5 px-4 py-3 border-b-2 transition-all whitespace-nowrap ${
              activeTab === tab.id
                ? 'border-[#074ce0] text-[#074ce0] font-bold bg-[#074ce0]/5 rounded-t-[6px]'
                : 'border-transparent text-[#454c58] hover:text-[#16191f] hover:border-[#dde0e6]'
            }`}
          >
            <span>{tab.icon}</span>
            <span>{tab.label}</span>
          </button>
        ))}
      </div>

      {/* TAB CONTENT 1: RESUMEN Y DATOS */}
      {activeTab === 'resumen' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          
          {/* Left Column: Entities & Locations */}
          <div className="md:col-span-2 space-y-6">
            <div className="bg-[#ffffff] border border-[#dde0e6] rounded-[12px] p-5 shadow-xs space-y-4">
              <h3 className="font-display font-bold text-xs uppercase text-[#16191f] tracking-wide border-b border-[#dde0e6] pb-2">
                Distinción Jurídica: Entidad vs. Instalación Específica
              </h3>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div>
                  <span className="font-bold text-[#454c58] block text-[11px]">Entidad Jurídica (Empresa)</span>
                  <span className="font-bold text-sm text-[#16191f] block mt-0.5">{expediente.entidad}</span>
                  <span className="text-[#454c58] text-xs">RUT: {expediente.rut}</span>
                </div>

                <div>
                  <span className="font-bold text-[#454c58] block text-[11px]">Instalación o Establecimiento Evaluado</span>
                  <span className="font-bold text-sm text-[#074ce0] block mt-0.5">{expediente.instalacion}</span>
                  <span className="text-[#454c58] text-xs">{expediente.tipoInstalacion}</span>
                </div>

                <div>
                  <span className="font-bold text-[#454c58] block text-[11px]">Dirección y Ubicación Física</span>
                  <span className="text-[#16191f] font-medium block mt-0.5">{expediente.direccion}</span>
                  <span className="text-[#454c58] text-xs">{expediente.comuna}, {expediente.region}</span>
                </div>

                <div>
                  <span className="font-bold text-[#454c58] block text-[11px]">Representante Legal y Contacto</span>
                  <span className="text-[#16191f] font-medium block mt-0.5">{expediente.representanteLegal}</span>
                  <span className="text-[#454c58] text-xs">{expediente.contactoEmail}</span>
                </div>
              </div>
            </div>

            <div className="bg-[#ffffff] border border-[#dde0e6] rounded-[12px] p-5 shadow-xs space-y-3 text-xs">
              <h3 className="font-display font-bold text-xs uppercase text-[#16191f] tracking-wide border-b border-[#dde0e6] pb-2">
                Motivo y Fundamentos de la Solicitud Ministerial
              </h3>
              <p className="text-[#16191f] leading-relaxed bg-[#f3f4f6] p-3.5 rounded-[8px] border border-[#dde0e6]">
                "{expediente.motivo}"
              </p>
            </div>

            <div className="bg-[#ffffff] border border-[#dde0e6] rounded-[12px] p-5 shadow-xs space-y-3 text-xs">
              <h3 className="font-display font-bold text-xs uppercase text-[#16191f] tracking-wide border-b border-[#dde0e6] pb-2">
                Antecedentes Adjuntos al Expediente
              </h3>
              <ul className="divide-y divide-[#dde0e6]">
                {expediente.antecedentesAdjuntos.map((ant, i) => (
                  <li key={i} className="py-2.5 flex items-center justify-between">
                    <span className="flex items-center gap-2 text-[#16191f]">
                      <span className="text-[#074ce0]">📄</span>
                      <span>{ant}</span>
                    </span>
                    <span className="text-[10px] font-mono text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-[4px]">
                      Verificado
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Right Column: Roles & Assignment Information */}
          <div className="space-y-6">
            <div className="bg-[#ffffff] border border-[#dde0e6] rounded-[12px] p-5 shadow-xs space-y-4 text-xs">
              <h3 className="font-display font-bold text-xs uppercase text-[#16191f] tracking-wide border-b border-[#dde0e6] pb-2">
                Responsables Intervinientes
              </h3>

              <div className="space-y-3">
                <div className="p-3 bg-[#f3f4f6] rounded-[8px] space-y-1">
                  <span className="font-bold text-[#074ce0] text-[10px] uppercase block">Unidad Solicitante SPD</span>
                  <span className="font-semibold text-[#16191f] block">{expediente.unidadSolicitanteSPD}</span>
                  <span className="text-[11px] text-[#454c58] block">Responsable: {expediente.responsableSPD}</span>
                </div>

                <div className="p-3 bg-[#f3f4f6] rounded-[8px] space-y-1">
                  <span className="font-bold text-emerald-800 text-[10px] uppercase block">Unidad Responsable Carabineros</span>
                  <span className="font-semibold text-[#16191f] block">{expediente.unidadDerivada || expediente.unidadDestinataria}</span>
                  <span className="text-[11px] text-[#454c58] block">
                    Jefatura Revisora: {expediente.jefaturaRevisora?.grado} {expediente.jefaturaRevisora?.nombre || 'Coronel Rodrigo Fuenzalida C.'}
                  </span>
                </div>

                <div className="p-3 bg-emerald-50/70 border border-emerald-200 rounded-[8px] space-y-1">
                  <span className="font-bold text-emerald-900 text-[10px] uppercase block">Carabinero Evaluador de Terreno</span>
                  <span className="font-bold text-[#16191f] block">
                    {expediente.carabineroAsignado 
                      ? `${expediente.carabineroAsignado.grado} ${expediente.carabineroAsignado.nombre}`
                      : 'Pendiente de Asignación Policial'
                    }
                  </span>
                  {expediente.carabineroAsignado && (
                    <span className="text-[11px] text-emerald-950 block">
                      Placa N° {expediente.carabineroAsignado.placa} · {expediente.carabineroAsignado.dotacion}
                    </span>
                  )}
                  {expediente.instruccionesAsignacion && (
                    <p className="text-[10px] text-emerald-900 pt-1 border-t border-emerald-200 italic">
                      "{expediente.instruccionesAsignacion}"
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* Summary Score Card */}
            <div className="bg-[#ffffff] border border-[#dde0e6] rounded-[12px] p-5 shadow-xs text-center space-y-2">
              <span className="text-[11px] font-bold text-[#454c58] uppercase block">
                Puntaje Técnico Matriz Res. Ex. 1820
              </span>
              <span className="text-3xl font-display font-extrabold text-[#16191f] block">
                {scoreMatriz.toFixed(2)}
              </span>
              <span className={`inline-block px-3 py-1 rounded-[6px] text-xs font-bold uppercase ${
                nivelMatriz === 'Alto' ? 'bg-red-100 text-red-800' : nivelMatriz === 'Medio' ? 'bg-amber-100 text-amber-800' : 'bg-emerald-100 text-emerald-800'
              }`}>
                Riesgo {nivelMatriz}
              </span>
              <p className="text-[10px] text-[#454c58] pt-2">
                Conforme al cálculo algorítmico oficial de la Ley N° 21.659.
              </p>
            </div>
          </div>

        </div>
      )}

      {/* TAB CONTENT 2: MATRIZ DE FACTORES DE RIESGO RES. EX. 1820 */}
      {activeTab === 'matriz' && (
        <div className="space-y-6">
          
          {/* Matrix Actions & Status Bar */}
          <div className="bg-[#ffffff] border border-[#dde0e6] rounded-[12px] p-5 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xl">📝</span>
                <h3 className="font-display font-bold text-sm text-[#16191f]">
                  Matriz de Factores de Riesgo (Resolución Exenta N° 1.820 SPD)
                </h3>
              </div>
              <p className="text-xs text-[#454c58] mt-0.5">
                Evaluación técnica ponderada de los 12 factores normativos aplicados en terreno a la instalación "{expediente.instalacion}".
              </p>
            </div>

            <div className="flex items-center gap-3">
              <div className="text-right pr-2">
                <span className="text-[10px] font-bold text-[#454c58] uppercase block">Puntaje Consolidado</span>
                <span className="text-xl font-display font-black text-[#074ce0]">
                  {scoreMatriz.toFixed(2)} / 10.00
                </span>
              </div>
              <button
                onClick={onAbrirMatrizRiesgo}
                className="px-4 py-2 bg-[#074ce0] text-white font-bold text-xs rounded-[8px] hover:bg-[#053ec0] shadow-xs flex items-center gap-1.5 transition-colors"
              >
                <span>🛠️</span>
                <span>Abrir matriz de riesgo interactiva</span>
              </button>
            </div>
          </div>

          {/* Table of 12 Factors */}
          <div className="bg-[#ffffff] border border-[#dde0e6] rounded-[12px] shadow-xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead className="bg-[#f3f4f6] text-[#454c58] font-bold uppercase text-[10px] tracking-wider border-b border-[#dde0e6]">
                  <tr>
                    <th className="p-3.5"># Factor Normativo</th>
                    <th className="p-3.5">Descripción Reglamentaria</th>
                    <th className="p-3.5 text-center">Valor Registrado</th>
                    <th className="p-3.5 text-center">Puntaje</th>
                    <th className="p-3.5 text-center">Ponderador</th>
                    <th className="p-3.5 text-center">Contribución</th>
                    <th className="p-3.5">Observación Pericial de Terreno</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#dde0e6] text-[#16191f]">
                  {INDICATORS.map((ind, i) => {
                    const rawVal = expediente.matrizData[ind.id] || 0;
                    const numVal = typeof rawVal === 'number' ? rawVal : Number(rawVal) || 5;
                    const weight = WEIGHTS[ind.id] || 8.33;
                    const contrib = (numVal * weight) / 100;
                    const obs = expediente.matrizData.observations?.[ind.id] || 'Conforme a inspección en terreno.';

                    return (
                      <tr key={ind.id} className="hover:bg-[#fcfcfd]">
                        <td className="p-3.5 font-bold font-mono text-[#074ce0]">
                          F{i + 1}
                        </td>
                        <td className="p-3.5">
                          <span className="font-semibold text-[#16191f] block">{ind.title}</span>
                          <span className="text-[11px] text-[#454c58]">{ind.description || ind.helperText || ''}</span>
                        </td>
                        <td className="p-3.5 text-center font-mono text-[11px]">
                          {String(rawVal).slice(0, 20)}
                        </td>
                        <td className="p-3.5 text-center font-bold text-sm">
                          <span className={`px-2 py-0.5 rounded-[4px] ${
                            numVal >= 8 ? 'bg-red-100 text-red-800' : numVal >= 5 ? 'bg-amber-100 text-amber-800' : 'bg-emerald-100 text-emerald-800'
                          }`}>
                            {numVal}
                          </span>
                        </td>
                        <td className="p-3.5 text-center text-[#454c58] font-medium">
                          {weight}%
                        </td>
                        <td className="p-3.5 text-center font-bold text-[#16191f]">
                          {contrib.toFixed(2)}
                        </td>
                        <td className="p-3.5 text-[#454c58] text-[11px] max-w-xs">
                          {obs}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

        </div>
      )}

      {/* TAB CONTENT 3: DOCUMENTOS OFICIALES Y VISOR IMPRIMIBLE */}
      {activeTab === 'documentos' && (
        <div className="space-y-6">
          
          <div className="bg-[#ffffff] border border-[#dde0e6] rounded-[12px] p-5 shadow-xs">
            <h3 className="font-display font-bold text-sm text-[#16191f]">
              Expediente Documental de la Evaluación (Ley N° 21.659)
            </h3>
            <p className="text-xs text-[#454c58] mt-0.5">
              Trazabilidad de oficios, informes y resoluciones con numeración diferenciada y acceso a vista imprimible o PDF.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            
            {/* 1. Oficio de Solicitud SPD */}
            <div className="bg-[#ffffff] border border-[#dde0e6] rounded-[12px] p-5 shadow-xs flex flex-col justify-between space-y-4">
              <div>
                <div className="flex justify-between items-start">
                  <div>
                    <span className="text-[10px] font-mono text-[#074ce0] bg-[#074ce0]/10 px-2 py-0.5 rounded font-bold uppercase">
                      Acto Inicial SPD
                    </span>
                    <h4 className="font-display font-bold text-sm text-[#16191f] mt-1">
                      Oficio de Solicitud de Evaluación
                    </h4>
                    <span className="font-mono text-xs font-bold text-[#16191f] block mt-0.5">
                      N° {expediente.oficioSolicitud.numero}
                    </span>
                  </div>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-[4px] uppercase ${
                    expediente.oficioSolicitud.despachado
                      ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                      : 'bg-amber-100 text-amber-800 border border-amber-300'
                  }`}>
                    {expediente.oficioSolicitud.despachado ? 'Despachado Oficialmente' : 'Borrador'}
                  </span>
                </div>

                <div className="mt-3 text-xs text-[#454c58] space-y-1">
                  <p><strong>Destinatario:</strong> {expediente.oficioSolicitud.destinatario}</p>
                  <p><strong>Fecha Despacho:</strong> {expediente.oficioSolicitud.fechaDespacho || 'Pendiente'}</p>
                  <p className="line-clamp-2 text-[11px] italic mt-1">"{expediente.oficioSolicitud.materia}"</p>
                </div>
              </div>

              <div className="pt-3 border-t border-[#dde0e6] flex items-center justify-between">
                <button
                  onClick={() => onOpenDocumentViewer('oficio_solicitud')}
                  className="px-3 py-1.5 bg-[#f3f4f6] hover:bg-[#dde0e6] text-[#16191f] text-xs font-semibold rounded-[6px] transition-colors"
                >
                  👁️ Ver Oficio Imprimible
                </button>

                {expediente.oficioConductor?.despachado && (
                  <button
                    onClick={() => onOpenDocumentViewer('oficio_conductor')}
                    className="text-xs text-[#074ce0] font-semibold hover:underline"
                  >
                    Abrir Respuesta Conductora →
                  </button>
                )}
              </div>
            </div>

            {/* 2. Informe Técnico Carabineros */}
            <div className="bg-[#ffffff] border border-[#dde0e6] rounded-[12px] p-5 shadow-xs flex flex-col justify-between space-y-4">
              <div>
                <div className="flex justify-between items-start">
                  <div>
                    <span className="text-[10px] font-mono text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded font-bold uppercase">
                      Peritaje de Terreno
                    </span>
                    <h4 className="font-display font-bold text-sm text-[#16191f] mt-1">
                      Informe Técnico de Inspección
                    </h4>
                    <span className="font-mono text-xs font-bold text-[#16191f] block mt-0.5">
                      N° {expediente.informeTecnico?.numero || 'Pendiente de emisión'}
                    </span>
                  </div>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-[4px] uppercase ${
                    expediente.informeTecnico?.estadoVisacion === 'visado'
                      ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                      : expediente.informeTecnico?.estadoVisacion === 'devuelto'
                      ? 'bg-red-100 text-red-800 border border-red-300'
                      : 'bg-amber-100 text-amber-800 border border-amber-300'
                  }`}>
                    {expediente.informeTecnico?.estadoVisacion || 'No elaborado'}
                  </span>
                </div>

                <div className="mt-3 text-xs text-[#454c58] space-y-1">
                  <p><strong>Evaluador:</strong> {expediente.informeTecnico?.evaluadorNombre || expediente.carabineroAsignado?.nombre || 'S/A'}</p>
                  <p><strong>Puntaje Técnico:</strong> {expediente.informeTecnico ? `${expediente.informeTecnico.puntajeTotal.toFixed(2)} pts (Riesgo ${expediente.informeTecnico.nivelRiesgo})` : 'S/I'}</p>
                  {expediente.informeTecnico?.visadoPor && (
                    <p className="text-emerald-800 font-semibold text-[11px]">
                      ✓ Visado por: {expediente.informeTecnico.visadoPor} ({expediente.informeTecnico.fechaVisacion})
                    </p>
                  )}
                </div>
              </div>

              <div className="pt-3 border-t border-[#dde0e6] flex items-center justify-between">
                <button
                  disabled={!expediente.informeTecnico}
                  onClick={() => onOpenDocumentViewer('informe_tecnico')}
                  className="px-3 py-1.5 bg-[#f3f4f6] hover:bg-[#dde0e6] disabled:opacity-40 text-[#16191f] text-xs font-semibold rounded-[6px] transition-colors"
                >
                  👁️ Ver Informe Imprimible
                </button>
              </div>
            </div>

            {/* 3. Oficio Conductor Carabineros -> SPD */}
            <div className="bg-[#ffffff] border border-[#dde0e6] rounded-[12px] p-5 shadow-xs flex flex-col justify-between space-y-4">
              <div>
                <div className="flex justify-between items-start">
                  <div>
                    <span className="text-[10px] font-mono text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded font-bold uppercase">
                      Despacho Policial
                    </span>
                    <h4 className="font-display font-bold text-sm text-[#16191f] mt-1">
                      Oficio Conductor de Carabineros a SPD
                    </h4>
                    <span className="font-mono text-xs font-bold text-[#16191f] block mt-0.5">
                      N° {expediente.oficioConductor?.numero || 'Pendiente de generación'}
                    </span>
                  </div>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-[4px] uppercase ${
                    expediente.oficioConductor?.despachado
                      ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                      : 'bg-gray-100 text-gray-700'
                  }`}>
                    {expediente.oficioConductor?.despachado ? 'Despachado a SPD' : 'En elaboración'}
                  </span>
                </div>

                <div className="mt-3 text-xs text-[#454c58] space-y-1">
                  <p><strong>Emisor:</strong> {expediente.oficioConductor?.emisor || 'Jefatura Depto. Seguridad Privada'}</p>
                  <p><strong>Referencia:</strong> {expediente.oficioConductor?.referencia || `Responde Oficio ${expediente.oficioSolicitud.numero}`}</p>
                  <p className="text-[11px] text-[#454c58]">Anexos: 1. Matriz Res. 1820; 2. Informe Visado; 3. Registro fotográfico.</p>
                </div>
              </div>

              <div className="pt-3 border-t border-[#dde0e6] flex items-center justify-between">
                <button
                  disabled={!expediente.oficioConductor}
                  onClick={() => onOpenDocumentViewer('oficio_conductor')}
                  className="px-3 py-1.5 bg-[#f3f4f6] hover:bg-[#dde0e6] disabled:opacity-40 text-[#16191f] text-xs font-semibold rounded-[6px] transition-colors"
                >
                  👁️ Ver Oficio Conductor Imprimible
                </button>

                <button
                  onClick={() => onOpenDocumentViewer('oficio_solicitud')}
                  className="text-xs text-[#074ce0] font-semibold hover:underline"
                >
                  ← Ver Solicitud Original
                </button>
              </div>
            </div>

            {/* 4. Proyecto o Resolución Exenta SPD */}
            <div className="bg-[#ffffff] border border-[#dde0e6] rounded-[12px] p-5 shadow-xs flex flex-col justify-between space-y-4">
              <div>
                <div className="flex justify-between items-start">
                  <div>
                    <span className="text-[10px] font-mono text-[#074ce0] bg-[#074ce0]/10 px-2 py-0.5 rounded font-bold uppercase">
                      Acto Administrativo Resolutorio
                    </span>
                    <h4 className="font-display font-bold text-sm text-[#16191f] mt-1">
                      Resolución Exenta Ministerial (SPD)
                    </h4>
                    <span className="font-mono text-xs font-bold text-[#16191f] block mt-0.5">
                      N° {expediente.resolucionExenta?.numero || 'PROYECTO BORRADOR'}
                    </span>
                  </div>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-[4px] uppercase ${
                    expediente.resolucionExenta?.estado === 'emitida'
                      ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                      : 'bg-amber-100 text-amber-800 border border-amber-300'
                  }`}>
                    {expediente.resolucionExenta?.estado === 'emitida' ? 'Resolución Emitida' : 'Proyecto en Revisión'}
                  </span>
                </div>

                <div className="mt-3 text-xs text-[#454c58] space-y-1">
                  <p><strong>Calificación Jurídica:</strong> {expediente.resolucionExenta ? (expediente.resolucionExenta.calidadEntidadObligada ? 'ENTIDAD OBLIGADA' : 'NO OBLIGADA') : 'Pendiente'}</p>
                  <p><strong>Riesgo Autoridad:</strong> {expediente.resolucionExenta?.nivelRiesgoAutoridad || 'Pendiente'}</p>
                  <p className="text-[11px] text-[#454c58]">Firma: Dra. Paulina Soto B. (Jefa División Seguridad Privada)</p>
                </div>
              </div>

              <div className="pt-3 border-t border-[#dde0e6] flex items-center justify-between">
                <button
                  disabled={!expediente.resolucionExenta}
                  onClick={() => onOpenDocumentViewer('resolucion_exenta')}
                  className="px-3 py-1.5 bg-[#f3f4f6] hover:bg-[#dde0e6] disabled:opacity-40 text-[#16191f] text-xs font-semibold rounded-[6px] transition-colors"
                >
                  👁️ Ver Resolución Imprimible
                </button>

                {expediente.notificacion?.notificado && (
                  <button
                    onClick={() => onOpenDocumentViewer('notificacion')}
                    className="text-xs text-emerald-700 font-semibold hover:underline"
                  >
                    Ver Notificación Oficial →
                  </button>
                )}
              </div>
            </div>

          </div>

        </div>
      )}

      {/* TAB CONTENT 4: ACLARACIONES ENTRE SPD Y CARABINEROS */}
      {activeTab === 'aclaraciones' && (
        <div className="space-y-6">
          
          <div className="bg-[#ffffff] border border-[#dde0e6] rounded-[12px] p-5 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className="font-display font-bold text-sm text-[#16191f]">
                Consultas y Aclaraciones Técnicas del Expediente
              </h3>
              <p className="text-xs text-[#454c58] mt-0.5">
                Canal formal de comunicación entre analistas de la SPD y la comisión policial evaluadora.
              </p>
            </div>

            <button
              onClick={() => setMostrarFormAclaracion(!mostrarFormAclaracion)}
              className="px-3.5 py-1.5 bg-[#074ce0] text-white text-xs font-semibold rounded-[8px] hover:bg-[#053ec0] transition-colors shadow-xs"
            >
              {mostrarFormAclaracion ? 'Cancelar' : '➕ Solicitar Aclaración a Carabineros'}
            </button>
          </div>

          {/* Form to ask clarification */}
          {mostrarFormAclaracion && (
            <form onSubmit={handleEnviarAclaracion} className="bg-[#ffffff] border border-blue-200 rounded-[12px] p-5 shadow-xs space-y-3 text-xs">
              <h4 className="font-bold text-[#16191f]">Nueva Solicitud de Aclaración</h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-[#454c58] mb-1">Destinatario</label>
                  <input
                    type="text"
                    value={destinatarioAclaracion}
                    onChange={e => setDestinatarioAclaracion(e.target.value)}
                    className="w-full px-3 py-2 border border-[#dde0e6] rounded-[6px]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-[#454c58] mb-1">Solicitante</label>
                  <input
                    type="text"
                    value={perfil.nombre}
                    disabled
                    className="w-full px-3 py-2 bg-gray-100 border border-[#dde0e6] rounded-[6px]"
                  />
                </div>
              </div>
              <div>
                <label className="block text-[11px] font-bold text-[#454c58] mb-1">Pregunta / Requerimiento Técnico</label>
                <textarea
                  rows={3}
                  value={preguntaAclaracion}
                  onChange={e => setPreguntaAclaracion(e.target.value)}
                  placeholder="Ej: Solicito precisar si la dotación de guardias nocturna cuenta con apoyo de televigilancia conectada a central Alpha..."
                  className="w-full px-3 py-2 border border-[#dde0e6] rounded-[6px]"
                  required
                />
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#074ce0] text-white font-semibold rounded-[6px]"
                >
                  Registrar en Expediente
                </button>
              </div>
            </form>
          )}

          {/* Clarifications List */}
          <div className="space-y-4">
            {expediente.aclaraciones.length === 0 ? (
              <div className="bg-[#ffffff] border border-[#dde0e6] rounded-[12px] p-8 text-center text-[#454c58] text-xs">
                No se registran solicitudes de aclaración en este expediente.
              </div>
            ) : (
              expediente.aclaraciones.map(acl => (
                <div key={acl.id} className="bg-[#ffffff] border border-[#dde0e6] rounded-[12px] p-5 shadow-xs space-y-3 text-xs">
                  <div className="flex justify-between items-start">
                    <div>
                      <span className="font-bold text-[#16191f]">{acl.solicitante}</span>
                      <span className="text-[#454c58] text-[11px] ml-2">hacia {acl.destinatario}</span>
                    </div>
                    <span className="text-[10px] text-[#454c58]">
                      {new Date(acl.fecha).toLocaleDateString('es-CL')} {new Date(acl.fecha).toLocaleTimeString('es-CL', { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>

                  <p className="text-[#16191f] bg-[#f3f4f6] p-3 rounded-[6px] border border-[#dde0e6]">
                    <strong>Pregunta:</strong> {acl.pregunta}
                  </p>

                  {acl.respuesta ? (
                    <div className="bg-emerald-50 border border-emerald-200 p-3 rounded-[6px] space-y-1">
                      <div className="flex justify-between text-[11px] text-emerald-950 font-bold">
                        <span>Respuesta de {acl.respondidoPor}:</span>
                        <span className="text-emerald-800 text-[10px]">
                          {acl.fechaRespuesta ? new Date(acl.fechaRespuesta).toLocaleDateString('es-CL') : ''}
                        </span>
                      </div>
                      <p className="text-emerald-900 leading-relaxed">
                        {acl.respuesta}
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-2 pt-2 border-t border-[#dde0e6]">
                      <span className="block text-[11px] font-bold text-amber-800">
                        Respuesta pendiente de Carabineros
                      </span>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={respuestaTemp[acl.id] || ''}
                          onChange={e => setRespuestaTemp({ ...respuestaTemp, [acl.id]: e.target.value })}
                          placeholder="Escribir respuesta pericial..."
                          className="flex-1 px-3 py-1.5 border border-[#dde0e6] rounded-[6px] text-xs"
                        />
                        <button
                          onClick={() => handleResponderAclaracion(acl.id)}
                          className="px-3 py-1.5 bg-emerald-700 text-white font-semibold rounded-[6px] hover:bg-emerald-800"
                        >
                          Responder
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>

        </div>
      )}

      {/* TAB CONTENT 5: HISTORIAL CRONOLÓGICO */}
      {activeTab === 'historial' && (
        <div className="bg-[#ffffff] border border-[#dde0e6] rounded-[12px] p-6 shadow-xs space-y-4">
          <h3 className="font-display font-bold text-sm text-[#16191f]">
            Línea de Tiempo y Auditoría Procesal (Ley N° 21.659)
          </h3>
          <p className="text-xs text-[#454c58]">
            Registro inmutable de movimientos, despachos, visaciones y resoluciones con marcas de tiempo auditables.
          </p>

          <div className="relative pl-6 space-y-6 before:absolute before:left-2 before:top-2 before:bottom-2 before:w-0.5 before:bg-[#dde0e6]">
            {expediente.historial.map((mov) => (
              <div key={mov.id} className="relative text-xs space-y-1">
                <span className="absolute -left-6 top-0 w-4 h-4 rounded-full bg-[#074ce0] border-2 border-white flex items-center justify-center text-[8px] text-white">
                  ✓
                </span>
                <div className="flex items-center gap-2">
                  <span className="font-bold text-[#16191f] text-sm">{mov.accion}</span>
                  <span className="text-[10px] font-mono text-[#454c58]">
                    {new Date(mov.fecha).toLocaleDateString('es-CL')} {new Date(mov.fecha).toLocaleTimeString('es-CL', { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
                <p className="text-[11px] text-[#454c58]">
                  Por <strong>{mov.usuario}</strong> ({mov.rol})
                </p>
                <p className="text-xs text-[#16191f] bg-[#f3f4f6] p-2.5 rounded-[6px] border border-[#dde0e6] mt-1">
                  {mov.detalle}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

    </div>
  );
};
