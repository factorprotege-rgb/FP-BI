import React, { useState, useEffect } from 'react';
import { 
  ExpedienteAdministrativo, 
  DemoProfileRole 
} from '../../types/spdRiskManagement';
import { 
  DEMO_PROFILES, 
  loadExpedientesFromStorage, 
  saveExpedientesToStorage,
  resetAllExpedientes,
  vincularEvaluacionMatriz
} from '../../services/spdRiskManagementService';
import { SPDBandejaTrabajo } from './SPDBandejaTrabajo';
import { SPDFichaExpediente } from './SPDFichaExpediente';
import { SPDPanelSeguimiento } from './SPDPanelSeguimiento';
import { SPDDocumentViewer } from './SPDDocumentViewer';
import { SPDMatrizRiesgoModal } from './SPDMatrizRiesgoModal';
import { 
  ModalNuevaSolicitud, 
  ModalDerivacionAsignacion, 
  ModalEmitirInforme, 
  ModalVisacion, 
  ModalResolucionSPD, 
  ModalNotificacion 
} from './SPDModals';
import { AuditRecord, RiskData, CalculationResult } from '../../types';

interface Props {
  auditsDisponibles: AuditRecord[];
  onOpenAuditFlow?: (auditData?: RiskData) => void;
}

export const SPDRiskManagementContainer: React.FC<Props> = ({ 
  auditsDisponibles
}) => {
  const [expedientes, setExpedientes] = useState<ExpedienteAdministrativo[]>(() => loadExpedientesFromStorage());
  const [perfilActivo, setPerfilActivo] = useState<DemoProfileRole>('spd_solicitante');
  const [activeSubTab, setActiveSubTab] = useState<'bandeja' | 'ficha' | 'panel'>('bandeja');
  const [expedienteSeleccionadoId, setExpedienteSeleccionadoId] = useState<string>('exp-2026-0089');

  // Modals state
  const [isNuevaSolicitudOpen, setIsNuevaSolicitudOpen] = useState(false);
  const [isAsignarOpen, setIsAsignarOpen] = useState(false);
  const [isInformeOpen, setIsInformeOpen] = useState(false);
  const [isVisacionOpen, setIsVisacionOpen] = useState(false);
  const [isResolucionOpen, setIsResolucionOpen] = useState(false);
  const [isNotificacionOpen, setIsNotificacionOpen] = useState(false);
  const [isMatrizModalOpen, setIsMatrizModalOpen] = useState(false);
  const [documentViewerTipo, setDocumentViewerTipo] = useState<null | 'oficio_solicitud' | 'informe_tecnico' | 'oficio_conductor' | 'resolucion_exenta' | 'notificacion'>(null);

  useEffect(() => {
    saveExpedientesToStorage(expedientes);
  }, [expedientes]);

  const selectedExpediente = expedientes.find(e => e.id === expedienteSeleccionadoId) || expedientes[0];

  const handleSelectExpediente = (exp: ExpedienteAdministrativo) => {
    setExpedienteSeleccionadoId(exp.id);
    setActiveSubTab('ficha');
  };

  const handleExpedienteUpdated = (updated: ExpedienteAdministrativo) => {
    setExpedientes(prev => {
      const idx = prev.findIndex(e => e.id === updated.id);
      if (idx !== -1) {
        const copy = [...prev];
        copy[idx] = updated;
        return copy;
      }
      return [updated, ...prev];
    });
  };

  const handleNuevaSolicitudCreated = (nuevo: ExpedienteAdministrativo) => {
    setExpedientes(prev => [nuevo, ...prev]);
    setExpedienteSeleccionadoId(nuevo.id);
    setActiveSubTab('ficha');
  };

  const handleResetDemo = () => {
    if (window.confirm('¿Reiniciar todos los expedientes al estado inicial de demostración?')) {
      const fresh = resetAllExpedientes();
      setExpedientes(fresh);
      setExpedienteSeleccionadoId('exp-2026-0089');
      setPerfilActivo('spd_solicitante');
      setActiveSubTab('ficha');
    }
  };

  const handleLoadCasoLoBoza = () => {
    setExpedienteSeleccionadoId('exp-2026-0089');
    setActiveSubTab('ficha');
  };

  const handleGuardarMatrizAvance = (matrixData: RiskData, matrixResult: CalculationResult, auditId?: string) => {
    if (!selectedExpediente) return;
    const updated = vincularEvaluacionMatriz(
      selectedExpediente.id,
      matrixData,
      matrixResult,
      auditId,
      DEMO_PROFILES[perfilActivo].nombre
    );
    handleExpedienteUpdated(updated);
  };

  return (
    <div className="min-h-screen bg-[#fcfcfd] text-[#16191f] font-sans">
      
      {/* DEMO PROFILE SELECTOR BAR */}
      <div className="bg-[#16191f] text-white border-b border-[#2d3139] px-4 py-3 sticky top-0 z-40 shadow-sm">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-3">
          
          <div className="flex items-center gap-3">
            <span className="font-display font-extrabold text-xs tracking-tight uppercase text-white flex items-center gap-1.5">
              <span className="text-sm">🏛️</span>
              <span>Gestión Administrativa SPD</span>
            </span>
            <span className="text-[#454c58] hidden sm:inline">|</span>
            <span className="text-[11px] text-[#d0d4dd] font-mono hidden sm:inline">
              Res. Exenta 1.820 · Ley 21.659
            </span>
          </div>

          {/* Quick Demo Profile Switcher */}
          <div className="flex items-center gap-1.5 overflow-x-auto py-0.5">
            <span className="text-[11px] font-bold text-[#d0d4dd] uppercase tracking-wider mr-1 hidden lg:inline">
              Perfil Demo:
            </span>

            {[
              { id: 'spd_solicitante' as DemoProfileRole, label: '1. SPD Solicitante', icon: '🏛️', color: 'bg-[#074ce0]' },
              { id: 'carabineros_jefatura' as DemoProfileRole, label: '2. Jefatura Carabineros', icon: '👮‍♂️', color: 'bg-emerald-700' },
              { id: 'carabinero_evaluador' as DemoProfileRole, label: '3. Carabinero Terreno', icon: '🔍', color: 'bg-indigo-700' },
              { id: 'spd_resolutora' as DemoProfileRole, label: '4. SPD Resolutora', icon: '⚖️', color: 'bg-purple-800' }
            ].map(p => (
              <button
                key={p.id}
                onClick={() => setPerfilActivo(p.id)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-[6px] text-xs font-semibold transition-all whitespace-nowrap ${
                  perfilActivo === p.id
                    ? `${p.color} text-white shadow-xs font-bold ring-2 ring-white/30`
                    : 'text-[#d0d4dd] hover:text-white hover:bg-white/10'
                }`}
                title={`Cambiar al perfil de ${DEMO_PROFILES[p.id].nombre} (${DEMO_PROFILES[p.id].cargo})`}
              >
                <span>{p.icon}</span>
                <span>{p.label}</span>
              </button>
            ))}

            <button
              onClick={handleResetDemo}
              className="ml-2 px-2.5 py-1 text-[11px] text-[#d0d4dd] hover:text-white hover:bg-white/10 rounded-[6px] border border-white/20 transition-colors"
              title="Reiniciar todos los expedientes de demostración"
            >
              🔄 Reiniciar Demo
            </button>
          </div>

        </div>
      </div>

      {/* SUB-NAVIGATION BAR */}
      <div className="bg-[#ffffff] border-b border-[#dde0e6] sticky top-[49px] z-30 shadow-2xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex items-center justify-between h-14">
          <div className="flex items-center gap-2">
            {[
              { id: 'bandeja' as const, label: 'Bandeja de Trabajo por Perfil', icon: '📋' },
              { id: 'ficha' as const, label: `Ficha del Expediente (${selectedExpediente?.folio || 'EXP-0089'})`, icon: '📂' },
              { id: 'panel' as const, label: 'Panel de Seguimiento SPD', icon: '📊' }
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveSubTab(tab.id)}
                className={`flex items-center gap-2 px-3.5 py-2 rounded-[8px] text-xs font-semibold transition-all ${
                  activeSubTab === tab.id
                    ? 'bg-[#074ce0] text-white shadow-xs'
                    : 'text-[#454c58] hover:text-[#16191f] hover:bg-[#f3f4f6]'
                }`}
              >
                <span>{tab.icon}</span>
                <span>{tab.label}</span>
              </button>
            ))}
          </div>

          <div className="hidden sm:flex items-center gap-2 text-xs">
            <button
              onClick={handleLoadCasoLoBoza}
              className="px-3 py-1.5 bg-[#f3f4f6] text-[#16191f] hover:bg-[#dde0e6] font-semibold rounded-[6px] border border-[#dde0e6] transition-colors"
            >
              🎯 Caso Lo Boza (Pudahuel)
            </button>
          </div>
        </div>
      </div>

      {/* MAIN CONTAINER CONTENT */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
        
        {activeSubTab === 'bandeja' && (
          <SPDBandejaTrabajo
            expedientes={expedientes}
            perfilActivo={perfilActivo}
            onSelectExpediente={handleSelectExpediente}
            onOpenNuevaSolicitud={() => setIsNuevaSolicitudOpen(true)}
            onLoadCasoDemo={handleLoadCasoLoBoza}
          />
        )}

        {activeSubTab === 'ficha' && selectedExpediente && (
          <SPDFichaExpediente
            expediente={selectedExpediente}
            perfilActivo={perfilActivo}
            onBack={() => setActiveSubTab('bandeja')}
            onUpdated={handleExpedienteUpdated}
            onOpenDocumentViewer={(tipo) => setDocumentViewerTipo(tipo)}
            onOpenAsignarModal={() => setIsAsignarOpen(true)}
            onOpenInformeModal={() => setIsInformeOpen(true)}
            onOpenVisacionModal={() => setIsVisacionOpen(true)}
            onOpenResolucionModal={() => setIsResolucionOpen(true)}
            onOpenNotificacionModal={() => setIsNotificacionOpen(true)}
            onAbrirMatrizRiesgo={() => setIsMatrizModalOpen(true)}
          />
        )}

        {activeSubTab === 'panel' && (
          <SPDPanelSeguimiento
            expedientes={expedientes}
            onSelectExpediente={handleSelectExpediente}
          />
        )}

      </main>

      {/* MODALS */}
      {isNuevaSolicitudOpen && (
        <ModalNuevaSolicitud
          isOpen={isNuevaSolicitudOpen}
          onClose={() => setIsNuevaSolicitudOpen(false)}
          onCreated={handleNuevaSolicitudCreated}
          usuarioActual={DEMO_PROFILES[perfilActivo].nombre}
        />
      )}

      {isAsignarOpen && selectedExpediente && (
        <ModalDerivacionAsignacion
          isOpen={isAsignarOpen}
          onClose={() => setIsAsignarOpen(false)}
          expediente={selectedExpediente}
          onUpdated={handleExpedienteUpdated}
          usuarioActual={DEMO_PROFILES[perfilActivo].nombre}
        />
      )}

      {isInformeOpen && selectedExpediente && (
        <ModalEmitirInforme
          isOpen={isInformeOpen}
          onClose={() => setIsInformeOpen(false)}
          expediente={selectedExpediente}
          onUpdated={handleExpedienteUpdated}
          usuarioActual={DEMO_PROFILES[perfilActivo].nombre}
        />
      )}

      {isVisacionOpen && selectedExpediente && (
        <ModalVisacion
          isOpen={isVisacionOpen}
          onClose={() => setIsVisacionOpen(false)}
          expediente={selectedExpediente}
          onUpdated={handleExpedienteUpdated}
          usuarioActual={DEMO_PROFILES[perfilActivo].nombre}
        />
      )}

      {isResolucionOpen && selectedExpediente && (
        <ModalResolucionSPD
          isOpen={isResolucionOpen}
          onClose={() => setIsResolucionOpen(false)}
          expediente={selectedExpediente}
          onUpdated={handleExpedienteUpdated}
          usuarioActual={DEMO_PROFILES[perfilActivo].nombre}
        />
      )}

      {isNotificacionOpen && selectedExpediente && (
        <ModalNotificacion
          isOpen={isNotificacionOpen}
          onClose={() => setIsNotificacionOpen(false)}
          expediente={selectedExpediente}
          onUpdated={handleExpedienteUpdated}
          usuarioActual={DEMO_PROFILES[perfilActivo].nombre}
        />
      )}

      {isMatrizModalOpen && selectedExpediente && (
        <SPDMatrizRiesgoModal
          isOpen={isMatrizModalOpen}
          onClose={() => setIsMatrizModalOpen(false)}
          expediente={selectedExpediente}
          auditsDisponibles={auditsDisponibles}
          onGuardarAvance={handleGuardarMatrizAvance}
          usuarioActual={DEMO_PROFILES[perfilActivo].nombre}
        />
      )}

      {documentViewerTipo && selectedExpediente && (
        <SPDDocumentViewer
          expediente={selectedExpediente}
          tipoDocumento={documentViewerTipo}
          onClose={() => setDocumentViewerTipo(null)}
        />
      )}

    </div>
  );
};
