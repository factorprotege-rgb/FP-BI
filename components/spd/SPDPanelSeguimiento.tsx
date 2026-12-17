import React, { useState } from 'react';
import { ExpedienteAdministrativo } from '../../types/spdRiskManagement';

interface Props {
  expedientes: ExpedienteAdministrativo[];
  onSelectExpediente: (exp: ExpedienteAdministrativo) => void;
}

type KpiFilter = 'todos' | 'pendientes_asignacion' | 'en_terreno' | 'informes_llegados' | 'resoluciones_pendientes';

export const SPDPanelSeguimiento: React.FC<Props> = ({ expedientes, onSelectExpediente }) => {
  const [selectedKpi, setSelectedKpi] = useState<KpiFilter>('todos');

  // KPI Calculations
  const pendientesAsignacion = expedientes.filter(e => e.estado === 'solicitud_despachada');
  const enTerreno = expedientes.filter(e => 
    e.estado === 'asignada_unidad' || 
    e.estado === 'en_levantamiento' || 
    e.estado === 'informe_devuelto'
  );
  const informesLlegados = expedientes.filter(e => 
    e.estado === 'oficio_conductor_despachado' || 
    e.estado === 'en_analisis_spd' ||
    e.estado === 'informe_visado'
  );
  const resolucionesPendientes = expedientes.filter(e => 
    e.estado === 'resolucion_borrador' || 
    e.estado === 'resolucion_emitida'
  );
  const cerrados = expedientes.filter(e => e.estado === 'notificado_cerrado');

  // Filtered list based on selected KPI
  const filteredExpedientes = expedientes.filter(exp => {
    if (selectedKpi === 'pendientes_asignacion') return pendientesAsignacion.some(e => e.id === exp.id);
    if (selectedKpi === 'en_terreno') return enTerreno.some(e => e.id === exp.id);
    if (selectedKpi === 'informes_llegados') return informesLlegados.some(e => e.id === exp.id);
    if (selectedKpi === 'resoluciones_pendientes') return resolucionesPendientes.some(e => e.id === exp.id);
    return true;
  });

  // Risk distribution
  const altos = expedientes.filter(e => (e.informeTecnico?.nivelRiesgo || e.matrizResult?.classification) === 'Alto').length;
  const medios = expedientes.filter(e => (e.informeTecnico?.nivelRiesgo || e.matrizResult?.classification) === 'Medio').length;
  const bajos = expedientes.filter(e => (e.informeTecnico?.nivelRiesgo || e.matrizResult?.classification) === 'Bajo').length;

  return (
    <div className="space-y-6">
      
      {/* Title & Introduction */}
      <div className="bg-[#ffffff] border border-[#dde0e6] rounded-[12px] p-6 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xl">📊</span>
              <h2 className="font-display font-bold text-lg text-[#16191f]">
                Panel de Seguimiento Ministerial SPD
              </h2>
            </div>
            <p className="text-xs text-[#454c58] mt-1 max-w-2xl">
              Monitoreo ejecutivo en tiempo real del ciclo de aplicación de la <strong>Matriz de Factores de Riesgo (Res. Ex. N° 1.820 SPD)</strong> en el marco de la <strong>Ley N° 21.659 de Seguridad Privada</strong>.
            </p>
          </div>

          <div className="text-right font-mono text-xs text-[#454c58] shrink-0">
            <span className="block text-[11px] uppercase tracking-wider text-[#074ce0] font-bold">Universo de Fiscalización</span>
            <span className="text-xl font-display font-extrabold text-[#16191f]">{expedientes.length} Expedientes</span>
          </div>
        </div>
      </div>

      {/* 4 INTERACTIVE KPI CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* KPI 1 */}
        <div
          onClick={() => setSelectedKpi(selectedKpi === 'pendientes_asignacion' ? 'todos' : 'pendientes_asignacion')}
          className={`p-5 rounded-[12px] border transition-all cursor-pointer shadow-xs ${
            selectedKpi === 'pendientes_asignacion'
              ? 'bg-[#ffffff] border-[#074ce0] ring-2 ring-[#074ce0]/20'
              : 'bg-[#ffffff] border-[#dde0e6] hover:border-[#074ce0]/40'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#454c58] uppercase tracking-wider">Pendientes Asignación</span>
            <span className="text-xl">⏳</span>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-display font-extrabold text-amber-600">
              {pendientesAsignacion.length}
            </span>
            <span className="text-xs text-[#454c58]">solicitudes</span>
          </div>
          <p className="text-[11px] text-[#454c58] mt-2 line-clamp-2">
            Despachadas por SPD, en espera de asignación policial.
          </p>
          <div className="mt-3 pt-2 border-t border-[#dde0e6] flex items-center justify-between text-[11px]">
            <span className="font-semibold text-[#074ce0]">
              {selectedKpi === 'pendientes_asignacion' ? 'Filtro Activo ✓' : 'Clic para filtrar'}
            </span>
            <span className="text-[#454c58]">→</span>
          </div>
        </div>

        {/* KPI 2 */}
        <div
          onClick={() => setSelectedKpi(selectedKpi === 'en_terreno' ? 'todos' : 'en_terreno')}
          className={`p-5 rounded-[12px] border transition-all cursor-pointer shadow-xs ${
            selectedKpi === 'en_terreno'
              ? 'bg-[#ffffff] border-[#074ce0] ring-2 ring-[#074ce0]/20'
              : 'bg-[#ffffff] border-[#dde0e6] hover:border-[#074ce0]/40'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#454c58] uppercase tracking-wider">En Terreno / Visitas</span>
            <span className="text-xl">🔍</span>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-display font-extrabold text-indigo-600">
              {enTerreno.length}
            </span>
            <span className="text-xs text-[#454c58]">en inspección</span>
          </div>
          <p className="text-[11px] text-[#454c58] mt-2 line-clamp-2">
            Carabineros comisionados aplicando la Matriz 1820 in situ.
          </p>
          <div className="mt-3 pt-2 border-t border-[#dde0e6] flex items-center justify-between text-[11px]">
            <span className="font-semibold text-[#074ce0]">
              {selectedKpi === 'en_terreno' ? 'Filtro Activo ✓' : 'Clic para filtrar'}
            </span>
            <span className="text-[#454c58]">→</span>
          </div>
        </div>

        {/* KPI 3 */}
        <div
          onClick={() => setSelectedKpi(selectedKpi === 'informes_llegados' ? 'todos' : 'informes_llegados')}
          className={`p-5 rounded-[12px] border transition-all cursor-pointer shadow-xs ${
            selectedKpi === 'informes_llegados'
              ? 'bg-[#ffffff] border-[#074ce0] ring-2 ring-[#074ce0]/20'
              : 'bg-[#ffffff] border-[#dde0e6] hover:border-[#074ce0]/40'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#454c58] uppercase tracking-wider">Informes Llegados</span>
            <span className="text-xl">📥</span>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-display font-extrabold text-teal-600">
              {informesLlegados.length}
            </span>
            <span className="text-xs text-[#454c58]">oficios con informe</span>
          </div>
          <p className="text-[11px] text-[#454c58] mt-2 line-clamp-2">
            Informes visados recepcionados en SPD para dictamen.
          </p>
          <div className="mt-3 pt-2 border-t border-[#dde0e6] flex items-center justify-between text-[11px]">
            <span className="font-semibold text-[#074ce0]">
              {selectedKpi === 'informes_llegados' ? 'Filtro Activo ✓' : 'Clic para filtrar'}
            </span>
            <span className="text-[#454c58]">→</span>
          </div>
        </div>

        {/* KPI 4 */}
        <div
          onClick={() => setSelectedKpi(selectedKpi === 'resoluciones_pendientes' ? 'todos' : 'resoluciones_pendientes')}
          className={`p-5 rounded-[12px] border transition-all cursor-pointer shadow-xs ${
            selectedKpi === 'resoluciones_pendientes'
              ? 'bg-[#ffffff] border-[#074ce0] ring-2 ring-[#074ce0]/20'
              : 'bg-[#ffffff] border-[#dde0e6] hover:border-[#074ce0]/40'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#454c58] uppercase tracking-wider">Resoluciones / Notif.</span>
            <span className="text-xl">📜</span>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-display font-extrabold text-[#074ce0]">
              {resolucionesPendientes.length}
            </span>
            <span className="text-xs text-[#454c58]">por emitir/notif.</span>
          </div>
          <p className="text-[11px] text-[#454c58] mt-2 line-clamp-2">
            Resoluciones Exentas en proyecto o en trámite de notificación.
          </p>
          <div className="mt-3 pt-2 border-t border-[#dde0e6] flex items-center justify-between text-[11px]">
            <span className="font-semibold text-[#074ce0]">
              {selectedKpi === 'resoluciones_pendientes' ? 'Filtro Activo ✓' : 'Clic para filtrar'}
            </span>
            <span className="text-[#454c58]">→</span>
          </div>
        </div>

      </div>

      {/* Analytics Strip: Risk Distribution & Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Risk Breakdown Card */}
        <div className="bg-[#ffffff] border border-[#dde0e6] rounded-[12px] p-5 shadow-xs space-y-4">
          <h3 className="font-display font-bold text-xs uppercase text-[#16191f] tracking-wide">
            Distribución Técnica de Riesgo (Res. 1820)
          </h3>
          
          <div className="space-y-3 text-xs">
            <div>
              <div className="flex justify-between text-[11px] mb-1">
                <span className="font-semibold text-red-700">Riesgo Alto (≥ 7.00 pts)</span>
                <span className="font-bold">{altos} casos ({Math.round((altos / (expedientes.length || 1)) * 100)}%)</span>
              </div>
              <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
                <div className="h-full bg-red-600 rounded-full" style={{ width: `${(altos / (expedientes.length || 1)) * 100}%` }}></div>
              </div>
            </div>

            <div>
              <div className="flex justify-between text-[11px] mb-1">
                <span className="font-semibold text-amber-700">Riesgo Medio (4.00 - 6.99 pts)</span>
                <span className="font-bold">{medios} casos ({Math.round((medios / (expedientes.length || 1)) * 100)}%)</span>
              </div>
              <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
                <div className="h-full bg-amber-500 rounded-full" style={{ width: `${(medios / (expedientes.length || 1)) * 100}%` }}></div>
              </div>
            </div>

            <div>
              <div className="flex justify-between text-[11px] mb-1">
                <span className="font-semibold text-emerald-700">Riesgo Bajo (&lt; 4.00 pts)</span>
                <span className="font-bold">{bajos} casos ({Math.round((bajos / (expedientes.length || 1)) * 100)}%)</span>
              </div>
              <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
                <div className="h-full bg-emerald-600 rounded-full" style={{ width: `${(bajos / (expedientes.length || 1)) * 100}%` }}></div>
              </div>
            </div>
          </div>

          <p className="text-[10px] text-[#454c58] border-t border-[#dde0e6] pt-2">
            Base metodológica: Resolución Exenta N° 1.820 SPD (12 factores ponderados con artículo 7 reglamentario).
          </p>
        </div>

        {/* Legal Mandate Compliance */}
        <div className="lg:col-span-2 bg-[#ffffff] border border-[#dde0e6] rounded-[12px] p-5 shadow-xs space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="font-display font-bold text-xs uppercase text-[#16191f] tracking-wide">
              Flujo de Cumplimiento Institucional Ley N° 21.659
            </h3>
            <span className="text-[11px] font-mono text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-[4px] border border-emerald-200">
              {cerrados.length} Expedientes Notificados y Cerrados
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center text-xs">
            <div className="p-3 bg-[#f3f4f6] rounded-[8px]">
              <span className="text-[10px] text-[#454c58] block">1. Solicitud SPD</span>
              <span className="text-base font-bold text-[#16191f] block mt-0.5">{expedientes.length}</span>
              <span className="text-[9px] text-[#454c58]">Oficios emitidos</span>
            </div>
            <div className="p-3 bg-[#f3f4f6] rounded-[8px]">
              <span className="text-[10px] text-[#454c58] block">2. En Terreno</span>
              <span className="text-base font-bold text-indigo-700 block mt-0.5">{enTerreno.length}</span>
              <span className="text-[9px] text-[#454c58]">Carabineros en visita</span>
            </div>
            <div className="p-3 bg-[#f3f4f6] rounded-[8px]">
              <span className="text-[10px] text-[#454c58] block">3. Informes Visados</span>
              <span className="text-base font-bold text-teal-700 block mt-0.5">{informesLlegados.length}</span>
              <span className="text-[9px] text-[#454c58]">Con versión inmutable</span>
            </div>
            <div className="p-3 bg-[#f3f4f6] rounded-[8px]">
              <span className="text-[10px] text-[#454c58] block">4. Resoluciones</span>
              <span className="text-base font-bold text-[#074ce0] block mt-0.5">{resolucionesPendientes.length + cerrados.length}</span>
              <span className="text-[9px] text-[#454c58]">Art. 3 Ley 21.659</span>
            </div>
          </div>

          <div className="p-3 bg-blue-50/60 border border-blue-200 rounded-[8px] text-[11px] text-blue-900 leading-relaxed">
            <strong>Garantía de Trazabilidad:</strong> Al seleccionar cualquiera de las cifras superiores, la lista de expedientes inferior se filtra instantáneamente para revisar las instalaciones que componen dicho estado procesal.
          </div>
        </div>

      </div>

      {/* FILTERED EXPEDIENTES LIST */}
      <div className="bg-[#ffffff] border border-[#dde0e6] rounded-[12px] p-5 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#dde0e6] pb-3">
          <div>
            <h3 className="font-display font-bold text-sm text-[#16191f]">
              {selectedKpi === 'todos' && 'Todos los Expedientes Registrados'}
              {selectedKpi === 'pendientes_asignacion' && 'Expedientes Pendientes de Asignación Policial'}
              {selectedKpi === 'en_terreno' && 'Expedientes en Inspección Pericial de Terreno'}
              {selectedKpi === 'informes_llegados' && 'Informes Periciales Recepcionados en la SPD'}
              {selectedKpi === 'resoluciones_pendientes' && 'Resoluciones Exentas en Trámite / Notificación'}
            </h3>
            <span className="text-xs text-[#454c58]">
              Mostrando {filteredExpedientes.length} casos correspondientes al filtro seleccionado
            </span>
          </div>

          {selectedKpi !== 'todos' && (
            <button
              onClick={() => setSelectedKpi('todos')}
              className="text-xs font-semibold text-[#074ce0] hover:underline"
            >
              Ver todos los casos
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredExpedientes.map(exp => (
            <div
              key={exp.id}
              onClick={() => onSelectExpediente(exp)}
              className="p-4 rounded-[10px] border border-[#dde0e6] hover:border-[#074ce0] hover:shadow-xs transition-all cursor-pointer bg-[#fcfcfd] flex flex-col justify-between space-y-3"
            >
              <div className="flex justify-between items-start gap-2">
                <div>
                  <span className="font-mono text-xs font-bold text-[#074ce0] block">{exp.folio}</span>
                  <h4 className="font-display font-bold text-xs text-[#16191f] mt-0.5">{exp.instalacion}</h4>
                  <p className="text-[11px] text-[#454c58]">{exp.entidad} (RUT: {exp.rut})</p>
                </div>
                <span className="px-2 py-0.5 rounded-[4px] text-[10px] font-bold bg-[#ffffff] border border-[#dde0e6] text-[#16191f] shrink-0 font-mono">
                  {exp.comuna}
                </span>
              </div>

              <div className="text-[11px] space-y-1 text-[#454c58]">
                <p><strong>Responsable Actual:</strong> {exp.responsableActual.nombre} ({exp.responsableActual.unidad})</p>
                <p className="text-amber-900 bg-amber-50 p-1.5 rounded-[4px] border border-amber-200">
                  <strong>Próxima Acción:</strong> {exp.responsableActual.accionPendiente}
                </p>
              </div>

              <div className="pt-2 border-t border-[#dde0e6] flex items-center justify-between text-xs">
                <span className="text-[10px] font-mono text-[#454c58]">
                  Oficio: {exp.oficioSolicitud.numero}
                </span>
                <span className="font-semibold text-[#074ce0] hover:underline flex items-center gap-1">
                  <span>Abrir Expediente</span>
                  <span>→</span>
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
};
