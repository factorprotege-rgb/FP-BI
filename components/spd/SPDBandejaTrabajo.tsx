import React, { useState } from 'react';
import { ExpedienteAdministrativo, DemoProfileRole } from '../../types/spdRiskManagement';
import { DEMO_PROFILES, UNIDADES_CARABINEROS } from '../../services/spdRiskManagementService';

interface Props {
  expedientes: ExpedienteAdministrativo[];
  perfilActivo: DemoProfileRole;
  onSelectExpediente: (exp: ExpedienteAdministrativo) => void;
  onOpenNuevaSolicitud: () => void;
  onLoadCasoDemo: () => void;
}

export const SPDBandejaTrabajo: React.FC<Props> = ({
  expedientes,
  perfilActivo,
  onSelectExpediente,
  onOpenNuevaSolicitud,
  onLoadCasoDemo
}) => {
  const perfil = DEMO_PROFILES[perfilActivo];
  const [filtroTexto, setFiltroTexto] = useState('');
  const [filtroComuna, setFiltroComuna] = useState('todas');
  const [filtroUnidad, setFiltroUnidad] = useState('todas');
  const [filtroEstado, setFiltroEstado] = useState('todos');
  const [filtroSoloMios, setFiltroSoloMios] = useState(false);

  // Get unique comunas from expedientes
  const comunasDisponibles = Array.from(new Set(expedientes.map(e => e.comuna))).filter(Boolean);

  // Filter logic
  const filtrados = expedientes.filter(exp => {
    // Text search
    if (filtroTexto) {
      const q = filtroTexto.toLowerCase();
      const matchText = 
        exp.folio.toLowerCase().includes(q) ||
        exp.entidad.toLowerCase().includes(q) ||
        exp.instalacion.toLowerCase().includes(q) ||
        exp.comuna.toLowerCase().includes(q) ||
        exp.rut.toLowerCase().includes(q);
      if (!matchText) return false;
    }

    // Comuna
    if (filtroComuna !== 'todas' && exp.comuna !== filtroComuna) return false;

    // Unidad
    if (filtroUnidad !== 'todas') {
      const u = filtroUnidad.toLowerCase();
      const matchUnidad = 
        exp.unidadDestinataria.toLowerCase().includes(u) ||
        (exp.unidadDerivada && exp.unidadDerivada.toLowerCase().includes(u)) ||
        exp.unidadSolicitanteSPD.toLowerCase().includes(u);
      if (!matchUnidad) return false;
    }

    // Estado
    if (filtroEstado !== 'todos') {
      if (filtroEstado === 'pendientes_asignacion' && exp.estado === 'solicitud_despachada') return true;
      if (filtroEstado === 'en_terreno' && (exp.estado === 'asignada_unidad' || exp.estado === 'en_levantamiento' || exp.estado === 'informe_devuelto')) return true;
      if (filtroEstado === 'en_visacion' && exp.estado === 'informe_emitido') return true;
      if (filtroEstado === 'en_analisis_spd' && (exp.estado === 'oficio_conductor_despachado' || exp.estado === 'en_analisis_spd')) return true;
      if (filtroEstado === 'resolucion' && (exp.estado === 'resolucion_borrador' || exp.estado === 'resolucion_emitida')) return true;
      if (filtroEstado === 'cerrados' && exp.estado === 'notificado_cerrado') return true;
      if (exp.estado !== filtroEstado) return false;
    }

    // Filtro "Solo Mis Levantamientos / Casos"
    if (filtroSoloMios) {
      if (perfilActivo === 'carabinero_evaluador') {
        const esMio = exp.carabineroAsignado?.nombre.includes('Carlos Morales') || exp.estado === 'en_levantamiento';
        if (!esMio) return false;
      } else if (perfilActivo === 'carabineros_jefatura') {
        const esMio = exp.estado === 'solicitud_despachada' || exp.estado === 'informe_emitido' || exp.estado === 'informe_visado';
        if (!esMio) return false;
      } else if (perfilActivo === 'spd_solicitante') {
        const esMio = exp.estado === 'solicitud_borrador' || exp.estado === 'oficio_conductor_despachado' || exp.estado === 'en_analisis_spd';
        if (!esMio) return false;
      } else if (perfilActivo === 'spd_resolutora') {
        const esMio = exp.estado === 'oficio_conductor_despachado' || exp.estado === 'en_analisis_spd' || exp.estado === 'resolucion_borrador' || exp.estado === 'resolucion_emitida';
        if (!esMio) return false;
      }
    }

    return true;
  });

  const getBadgeEstado = (estado: string) => {
    switch (estado) {
      case 'solicitud_borrador':
        return <span className="px-2 py-0.5 rounded-[4px] text-[10px] font-bold bg-gray-100 text-gray-800 border border-gray-300">BORRADOR SOLICITUD</span>;
      case 'solicitud_despachada':
        return <span className="px-2 py-0.5 rounded-[4px] text-[10px] font-bold bg-amber-100 text-amber-900 border border-amber-300">DESPACHADA A CARABINEROS</span>;
      case 'asignada_unidad':
        return <span className="px-2 py-0.5 rounded-[4px] text-[10px] font-bold bg-blue-100 text-blue-900 border border-blue-300">ASIGNADA A COMISARÍA</span>;
      case 'en_levantamiento':
        return <span className="px-2 py-0.5 rounded-[4px] text-[10px] font-bold bg-indigo-100 text-indigo-900 border border-indigo-300">EN LEVANTAMIENTO TERRENO</span>;
      case 'informe_emitido':
        return <span className="px-2 py-0.5 rounded-[4px] text-[10px] font-bold bg-purple-100 text-purple-900 border border-purple-300">INFORME EN VISACIÓN</span>;
      case 'informe_devuelto':
        return <span className="px-2 py-0.5 rounded-[4px] text-[10px] font-bold bg-red-100 text-red-900 border border-red-300">DEVUELTO CON OBS.</span>;
      case 'informe_visado':
        return <span className="px-2 py-0.5 rounded-[4px] text-[10px] font-bold bg-emerald-100 text-emerald-900 border border-emerald-300">INFORME VISADO</span>;
      case 'oficio_conductor_despachado':
        return <span className="px-2 py-0.5 rounded-[4px] text-[10px] font-bold bg-teal-100 text-teal-900 border border-teal-300">OFICIO ENVIADO A SPD</span>;
      case 'en_analisis_spd':
        return <span className="px-2 py-0.5 rounded-[4px] text-[10px] font-bold bg-blue-100 text-blue-900 border border-blue-300">EN ANÁLISIS SPD</span>;
      case 'resolucion_borrador':
        return <span className="px-2 py-0.5 rounded-[4px] text-[10px] font-bold bg-orange-100 text-orange-900 border border-orange-300">PROYECTO RESOLUCIÓN</span>;
      case 'resolucion_emitida':
        return <span className="px-2 py-0.5 rounded-[4px] text-[10px] font-bold bg-emerald-100 text-emerald-900 border border-emerald-300">RESOLUCIÓN EMITIDA</span>;
      case 'notificado_cerrado':
        return <span className="px-2 py-0.5 rounded-[4px] text-[10px] font-bold bg-gray-200 text-gray-800 border border-gray-400">NOTIFICADO Y CERRADO</span>;
      default:
        return <span className="px-2 py-0.5 rounded-[4px] text-[10px] font-bold bg-gray-100 text-gray-700">{estado}</span>;
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Active Profile Context Banner */}
      <div className="bg-[#ffffff] border border-[#dde0e6] rounded-[12px] p-4 sm:p-5 shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-[10px] bg-[#f3f4f6] border border-[#dde0e6] flex items-center justify-center text-2xl shrink-0">
            {perfil.avatarIcon}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-display font-bold text-sm text-[#16191f]">{perfil.nombre}</span>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded-[4px] bg-[#074ce0]/10 text-[#074ce0] font-semibold">
                {perfil.cargo}
              </span>
            </div>
            <p className="text-xs text-[#454c58] mt-0.5">
              {perfil.institucion} · <span className="font-medium">{perfil.unidad}</span>
            </p>
            <p className="text-[11px] text-[#454c58] italic mt-1">
              "{perfil.descripcionRol}"
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 w-full md:w-auto justify-end">
          {perfilActivo === 'spd_solicitante' && (
            <button
              onClick={onOpenNuevaSolicitud}
              className="px-3.5 py-2 bg-[#074ce0] text-white text-xs font-semibold rounded-[8px] hover:bg-[#053ec0] transition-colors flex items-center gap-1.5 shadow-xs"
            >
              <span>➕</span>
              <span>Nueva Solicitud de Evaluación</span>
            </button>
          )}

          <button
            onClick={onLoadCasoDemo}
            className="px-3.5 py-2 bg-[#f3f4f6] text-[#16191f] text-xs font-semibold rounded-[8px] hover:bg-[#dde0e6] border border-[#dde0e6] transition-colors flex items-center gap-1.5"
            title="Abrir o restaurar el caso de demostración del Centro de Distribución Lo Boza en Pudahuel"
          >
            <span>🎯</span>
            <span>Ver Caso Demo Lo Boza</span>
          </button>
        </div>
      </div>

      {/* Filter Toolbar */}
      <div className="bg-[#ffffff] border border-[#dde0e6] rounded-[12px] p-4 shadow-xs space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 text-xs">
          {/* Search by text */}
          <div className="lg:col-span-2">
            <label className="block text-[11px] font-bold text-[#454c58] mb-1">Buscar por Folio, Entidad, Instalación o RUT</label>
            <div className="relative">
              <input
                type="text"
                value={filtroTexto}
                onChange={e => setFiltroTexto(e.target.value)}
                placeholder="Ej: EXP-2026-0089, Lo Boza, Pudahuel..."
                className="w-full px-3 py-2 pl-8 border border-[#dde0e6] rounded-[6px] focus:outline-none focus:border-[#074ce0] text-xs"
              />
              <span className="absolute left-2.5 top-2 text-[#454c58]">🔍</span>
            </div>
          </div>

          {/* Comuna filter */}
          <div>
            <label className="block text-[11px] font-bold text-[#454c58] mb-1">Comuna</label>
            <select
              value={filtroComuna}
              onChange={e => setFiltroComuna(e.target.value)}
              className="w-full px-2.5 py-2 border border-[#dde0e6] rounded-[6px] bg-white text-xs focus:outline-none focus:border-[#074ce0]"
            >
              <option value="todas">Todas las Comunas</option>
              {comunasDisponibles.map((c, i) => (
                <option key={i} value={c}>{c}</option>
              ))}
            </select>
          </div>

          {/* Unit filter */}
          <div>
            <label className="block text-[11px] font-bold text-[#454c58] mb-1">Unidad Responsable</label>
            <select
              value={filtroUnidad}
              onChange={e => setFiltroUnidad(e.target.value)}
              className="w-full px-2.5 py-2 border border-[#dde0e6] rounded-[6px] bg-white text-xs focus:outline-none focus:border-[#074ce0]"
            >
              <option value="todas">Todas las Unidades</option>
              <option value="SPD">Subsecretaría Prevención del Delito</option>
              <option value="Seguridad Privada">Depto. Seguridad Privada</option>
              <option value="Pudahuel">26ª Comisaría Pudahuel</option>
              <option value="San Bernardo">14ª Comisaría San Bernardo</option>
              <option value="Los Dominicos">47ª Comisaría Los Dominicos</option>
              <option value="Lampa">59ª Comisaría Lampa</option>
            </select>
          </div>

          {/* State filter */}
          <div>
            <label className="block text-[11px] font-bold text-[#454c58] mb-1">Estado de Tramitación</label>
            <select
              value={filtroEstado}
              onChange={e => setFiltroEstado(e.target.value)}
              className="w-full px-2.5 py-2 border border-[#dde0e6] rounded-[6px] bg-white text-xs focus:outline-none focus:border-[#074ce0]"
            >
              <option value="todos">Todos los Estados</option>
              <option value="pendientes_asignacion">Pendientes de Asignación</option>
              <option value="en_terreno">En Levantamiento / Terreno</option>
              <option value="en_visacion">Informes en Visación</option>
              <option value="en_analisis_spd">Informes Llegados a SPD</option>
              <option value="resolucion">Resolución Exenta (Borrador / Emitida)</option>
              <option value="cerrados">Notificados y Cerrados</option>
            </select>
          </div>
        </div>

        {/* Quick toggles */}
        <div className="pt-2 border-t border-[#dde0e6] flex flex-wrap items-center justify-between text-xs text-[#454c58]">
          <div className="flex items-center gap-4">
            <label className="flex items-center gap-2 cursor-pointer font-medium text-[#16191f]">
              <input
                type="checkbox"
                checked={filtroSoloMios}
                onChange={e => setFiltroSoloMios(e.target.checked)}
                className="w-3.5 h-3.5 text-[#074ce0] rounded"
              />
              <span>
                {perfilActivo === 'carabinero_evaluador' && 'Ver únicamente «Mis levantamientos»'}
                {perfilActivo === 'carabineros_jefatura' && 'Ver casos pendientes de asignación o visación de jefatura'}
                {perfilActivo === 'spd_solicitante' && 'Ver solicitudes de mi unidad'}
                {perfilActivo === 'spd_resolutora' && 'Ver casos pendientes de resolución ministerial'}
              </span>
            </label>
          </div>

          <span>Mostrando <strong>{filtrados.length}</strong> de {expedientes.length} expedientes</span>
        </div>
      </div>

      {/* Expedientes Table */}
      <div className="bg-[#ffffff] border border-[#dde0e6] rounded-[12px] shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead className="bg-[#f3f4f6] text-[#454c58] font-bold uppercase text-[10px] tracking-wider border-b border-[#dde0e6]">
              <tr>
                <th className="p-3.5">Folio / Fecha</th>
                <th className="p-3.5">Entidad e Instalación</th>
                <th className="p-3.5">Comuna</th>
                <th className="p-3.5">Estado</th>
                <th className="p-3.5">Unidad y Responsable Actual</th>
                <th className="p-3.5">Próxima Acción Requerida</th>
                <th className="p-3.5 text-right">Acción</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#dde0e6] text-[#16191f]">
              {filtrados.length === 0 ? (
                <tr>
                  <td colSpan={7} className="p-8 text-center text-[#454c58]">
                    No se encontraron expedientes con los filtros seleccionados.
                  </td>
                </tr>
              ) : (
                filtrados.map(exp => (
                  <tr 
                    key={exp.id}
                    onClick={() => onSelectExpediente(exp)}
                    className="hover:bg-[#fcfcfd] cursor-pointer transition-colors"
                  >
                    <td className="p-3.5 font-mono">
                      <span className="font-bold text-[#074ce0] block">{exp.folio}</span>
                      <span className="text-[10px] text-[#454c58]">
                        {new Date(exp.fechaCreacion).toLocaleDateString('es-CL')}
                      </span>
                    </td>

                    <td className="p-3.5">
                      <span className="font-bold text-[#16191f] block text-xs">{exp.instalacion}</span>
                      <span className="text-[11px] text-[#454c58]">
                        {exp.entidad} (RUT: {exp.rut})
                      </span>
                    </td>

                    <td className="p-3.5 text-[#454c58]">
                      <span className="font-medium text-[#16191f]">{exp.comuna}</span>
                      <span className="block text-[10px] text-[#454c58] truncate max-w-[120px]">{exp.direccion}</span>
                    </td>

                    <td className="p-3.5">
                      {getBadgeEstado(exp.estado)}
                    </td>

                    <td className="p-3.5">
                      <span className="font-semibold block text-[#16191f]">{exp.responsableActual.nombre}</span>
                      <span className="text-[10px] text-[#454c58] block">{exp.responsableActual.unidad}</span>
                    </td>

                    <td className="p-3.5">
                      <span className="text-[11px] text-amber-900 bg-amber-50/80 px-2 py-1 rounded-[4px] border border-amber-200/60 block line-clamp-2">
                        {exp.responsableActual.accionPendiente}
                      </span>
                    </td>

                    <td className="p-3.5 text-right">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onSelectExpediente(exp);
                        }}
                        className="px-3 py-1.5 bg-[#ffffff] border border-[#dde0e6] hover:border-[#074ce0] text-[#074ce0] font-semibold rounded-[6px] text-xs transition-colors shadow-2xs"
                      >
                        Abrir Ficha →
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
};
