import React, { useState } from 'react';
import { ExpedienteAdministrativo } from '../../types/spdRiskManagement';
import { RiskData, CalculationResult, AuditRecord } from '../../types';
import { calculateScore } from '../../utils';
import { INDICATORS, WEIGHTS } from '../../constants';
import IndicatorInput from '../IndicatorInput';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  expediente: ExpedienteAdministrativo;
  auditsDisponibles: AuditRecord[];
  onGuardarAvance: (data: RiskData, result: CalculationResult, auditId?: string) => void;
  usuarioActual: string;
}

export const SPDMatrizRiesgoModal: React.FC<Props> = ({
  isOpen,
  onClose,
  expediente,
  auditsDisponibles,
  onGuardarAvance,
  usuarioActual
}) => {
  const [data, setData] = useState<RiskData>(() => ({
    ...expediente.matrizData,
    entidad: expediente.entidad,
    direccion: expediente.direccion,
    comuna: expediente.comuna,
    rut: expediente.rut
  }));

  const [activeIndicatorIndex, setActiveIndicatorIndex] = useState(0);
  const [selectedAuditIdParaVincular, setSelectedAuditIdParaVincular] = useState<string>('');
  const [modoVincular, setModoVincular] = useState(false);

  if (!isOpen) return null;

  const currentResult: CalculationResult = calculateScore(data);

  const handleInputChange = (field: string, value: any) => {
    setData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleObservationChange = (field: string, obs: string) => {
    setData(prev => ({
      ...prev,
      observations: {
        ...prev.observations,
        [field]: obs
      }
    }));
  };

  const handleEvidenceChange = (field: string, ref: string) => {
    setData(prev => ({
      ...prev,
      evidenceRefs: {
        ...prev.evidenceRefs,
        [field]: ref
      }
    }));
  };

  const handleGuardarYVolver = () => {
    onGuardarAvance(data, currentResult);
    onClose();
  };

  const handleVincularExistente = () => {
    if (!selectedAuditIdParaVincular) return;
    const auditEncontrada = auditsDisponibles.find(a => a.id === selectedAuditIdParaVincular);
    if (auditEncontrada) {
      const confirmacion = window.confirm(
        `¿Vincular evaluación de fecha ${new Date(auditEncontrada.lastModified).toLocaleDateString('es-CL')} para "${auditEncontrada.entidad || 'Instalación'}"? Los datos de la matriz se actualizarán en este expediente.`
      );
      if (confirmacion) {
        setData({
          ...auditEncontrada,
          entidad: expediente.entidad,
          direccion: expediente.direccion,
          comuna: expediente.comuna,
          rut: expediente.rut
        });
        const nuevoResult = calculateScore(auditEncontrada);
        onGuardarAvance(auditEncontrada, nuevoResult, auditEncontrada.id);
        setModoVincular(false);
      }
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#16191f]/70 backdrop-blur-xs p-4 overflow-y-auto">
      <div className="bg-[#ffffff] text-[#16191f] w-full max-w-4xl rounded-[12px] shadow-2xl border border-[#dde0e6] flex flex-col max-h-[92vh] overflow-hidden">
        
        {/* Top Header */}
        <div className="bg-[#f3f4f6] px-6 py-4 border-b border-[#dde0e6] flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <span className="text-xl">📝</span>
            <div>
              <h3 className="font-display font-bold text-sm text-[#16191f]">
                Matriz de Factores de Riesgo (Resolución Exenta N° 1.820 SPD)
              </h3>
              <p className="text-xs text-[#454c58]">
                Expediente: <strong className="text-[#16191f]">{expediente.folio}</strong> · {expediente.instalacion} ({expediente.comuna})
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setModoVincular(!modoVincular)}
              className="px-3 py-1.5 bg-[#ffffff] border border-[#dde0e6] text-[#454c58] hover:text-[#16191f] text-xs font-medium rounded-[6px] transition-colors"
            >
              {modoVincular ? 'Volver al Levantamiento' : '🔗 Vincular Evaluación Existente'}
            </button>
            <button
              onClick={handleGuardarYVolver}
              className="px-4 py-1.5 bg-[#074ce0] text-white text-xs font-bold rounded-[6px] hover:bg-[#053ec0] transition-colors shadow-xs"
            >
              Guardar Avance y Volver
            </button>
            <button onClick={onClose} className="text-[#454c58] hover:text-[#16191f] text-sm ml-1">✕</button>
          </div>
        </div>

        {/* Live Score Strip */}
        <div className="bg-[#16191f] text-white px-6 py-3 flex items-center justify-between text-xs shrink-0">
          <div className="flex items-center gap-4">
            <span className="text-[#d0d4dd]">Puntaje Ponderado en Vivo:</span>
            <span className="text-xl font-display font-black text-[#074ce0] bg-white px-2.5 py-0.5 rounded-[4px]">
              {currentResult.score.toFixed(2)}
            </span>
            <span className="text-[#d0d4dd]">/ 10.00 pts</span>
            <span className={`px-2 py-0.5 rounded font-bold uppercase text-[10px] ${
              currentResult.classification === 'Alto' ? 'bg-red-500 text-white' : currentResult.classification === 'Medio' ? 'bg-amber-500 text-black' : 'bg-green-500 text-white'
            }`}>
              Riesgo {currentResult.classification}
            </span>
          </div>

          <span className="text-[11px] text-[#d0d4dd] font-mono hidden sm:inline">
            Evaluador: {usuarioActual}
          </span>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto space-y-6">
          
          {/* Vincular evaluacion panel */}
          {modoVincular ? (
            <div className="p-5 bg-blue-50/70 border border-blue-200 rounded-[10px] space-y-4 text-xs">
              <div>
                <h4 className="font-bold text-blue-950 text-sm">Vincular Evaluación Existente del Sistema</h4>
                <p className="text-blue-900 mt-1">
                  Permite asociar una matriz previamente levantada en terreno, verificando coincidencia de instalación y fecha.
                </p>
              </div>

              {auditsDisponibles.length === 0 ? (
                <p className="text-blue-800 italic">No se registran evaluaciones previas en el sistema local.</p>
              ) : (
                <div className="space-y-3">
                  <label className="block font-bold text-blue-950">Seleccione la Evaluación Pertinente:</label>
                  <select
                    value={selectedAuditIdParaVincular}
                    onChange={e => setSelectedAuditIdParaVincular(e.target.value)}
                    className="w-full px-3 py-2 bg-white border border-blue-300 rounded-[6px] text-xs"
                  >
                    <option value="">-- Seleccionar evaluación existente --</option>
                    {auditsDisponibles.map(a => (
                      <option key={a.id} value={a.id}>
                        {a.entidad || 'Sin nombre'} — {a.direccion || 'Sin dirección'} ({new Date(a.lastModified).toLocaleDateString('es-CL')}) — Score: {a.scoreSnapshot?.toFixed(2) || 'S/I'}
                      </option>
                    ))}
                  </select>

                  <div className="flex justify-end gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => setModoVincular(false)}
                      className="px-3 py-1.5 border border-blue-300 text-blue-900 rounded-[6px]"
                    >
                      Cancelar
                    </button>
                    <button
                      type="button"
                      disabled={!selectedAuditIdParaVincular}
                      onClick={handleVincularExistente}
                      className="px-4 py-1.5 bg-[#074ce0] text-white font-bold rounded-[6px] disabled:opacity-40"
                    >
                      Confirmar y Cargar Datos en este Expediente
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <>
              {/* Factors Stepper / Selector */}
              <div className="flex items-center justify-between border-b border-[#dde0e6] pb-3 overflow-x-auto gap-1">
                {INDICATORS.map((ind, i) => (
                  <button
                    key={ind.id}
                    onClick={() => setActiveIndicatorIndex(i)}
                    className={`px-3 py-1.5 rounded-[6px] text-xs font-semibold whitespace-nowrap transition-colors ${
                      activeIndicatorIndex === i
                        ? 'bg-[#074ce0] text-white'
                        : 'bg-[#f3f4f6] text-[#454c58] hover:bg-[#dde0e6]'
                    }`}
                  >
                    <span>F{i + 1}: {ind.title.split(' ')[0]}</span>
                  </button>
                ))}
              </div>

              {/* Active Indicator Evaluation Form */}
              <div className="bg-[#fcfcfd] border border-[#dde0e6] rounded-[10px] p-5">
                <div className="mb-4">
                  <span className="text-[10px] font-mono font-bold text-[#074ce0] uppercase">
                    Factor {activeIndicatorIndex + 1} de {INDICATORS.length} (Ponderación: {WEIGHTS[INDICATORS[activeIndicatorIndex].id] || 8.33}%)
                  </span>
                  <h4 className="font-display font-bold text-base text-[#16191f] mt-0.5">
                    {INDICATORS[activeIndicatorIndex].title}
                  </h4>
                  <p className="text-xs text-[#454c58] mt-1">
                    {INDICATORS[activeIndicatorIndex].description || INDICATORS[activeIndicatorIndex].helperText || ''}
                  </p>
                </div>

                <IndicatorInput
                  indicator={INDICATORS[activeIndicatorIndex]}
                  value={data[INDICATORS[activeIndicatorIndex].id] as any}
                  onChange={val => handleInputChange(INDICATORS[activeIndicatorIndex].id, val)}
                  observation={data.observations[INDICATORS[activeIndicatorIndex].id] || ''}
                  onObservationChange={val => handleObservationChange(INDICATORS[activeIndicatorIndex].id, val)}
                  evidence={data.evidenceRefs[INDICATORS[activeIndicatorIndex].id] || ''}
                  onEvidenceChange={val => handleEvidenceChange(INDICATORS[activeIndicatorIndex].id, val)}
                  isActive={true}
                />

                {/* Navigation inside matrix */}
                <div className="flex items-center justify-between mt-6 pt-4 border-t border-[#dde0e6]">
                  <button
                    disabled={activeIndicatorIndex === 0}
                    onClick={() => setActiveIndicatorIndex(prev => Math.max(0, prev - 1))}
                    className="px-3 py-1.5 border border-[#dde0e6] text-[#454c58] rounded-[6px] disabled:opacity-30 text-xs font-medium hover:bg-[#f3f4f6]"
                  >
                    ← Factor Anterior
                  </button>

                  <button
                    disabled={activeIndicatorIndex === INDICATORS.length - 1}
                    onClick={() => setActiveIndicatorIndex(prev => Math.min(INDICATORS.length - 1, prev + 1))}
                    className="px-4 py-1.5 bg-[#16191f] text-white rounded-[6px] disabled:opacity-30 text-xs font-semibold hover:bg-black"
                  >
                    Siguiente Factor →
                  </button>
                </div>
              </div>
            </>
          )}

        </div>

        {/* Modal Footer */}
        <div className="bg-[#f3f4f6] px-6 py-3.5 border-t border-[#dde0e6] flex items-center justify-between shrink-0 text-xs">
          <span className="text-[#454c58]">
            Al guardar, el puntaje pericial se consolidará en el expediente {expediente.folio}.
          </span>
          <button
            onClick={handleGuardarYVolver}
            className="px-5 py-2 bg-[#074ce0] text-white font-bold rounded-[8px] hover:bg-[#053ec0] shadow-xs transition-colors"
          >
            Guardar Avance y Volver al Expediente
          </button>
        </div>

      </div>
    </div>
  );
};
