import React, { useState } from 'react';
import { Client, Branch, AppUser } from '../types';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  clients: Client[];
  branches: Branch[];
  executives: AppUser[];
  onAssignClient: (client: Client, newEjecutivoName: string, newEjecutivoId?: string) => Promise<void>;
}

const formatCLP = (val: number) => `$${Math.round(val || 0).toLocaleString('es-CL')} CLP`;

export default function ExecutiveAssignmentModal({
  isOpen,
  onClose,
  clients,
  branches,
  executives,
  onAssignClient
}: Props) {
  const [selectedExecutiveFilter, setSelectedExecutiveFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [assigningId, setAssigningId] = useState<string | null>(null);

  if (!isOpen) return null;

  // Compute workload per executive
  const execStats = executives.map(exec => {
    const assignedClients = clients.filter(c => c.ejecutivoNombre === exec.name || c.ejecutivoId === exec.id);
    const assignedClientIds = new Set(assignedClients.map(c => c.id));
    const assignedBranches = branches.filter(b => assignedClientIds.has(b.clientId));
    
    const cotizado = assignedBranches.reduce((acc, b) => acc + (b.montoCotizadoTotal || 0), 0);
    const ganado = assignedBranches.reduce((acc, b) => acc + (b.montoGanadoTotal || 0), 0);

    return {
      exec,
      clientsCount: assignedClients.length,
      branchesCount: assignedBranches.length,
      cotizado,
      ganado
    };
  });

  // Filter clients to display
  const displayedClients = clients.filter(c => {
    if (selectedExecutiveFilter !== 'all') {
      const match = c.ejecutivoNombre === selectedExecutiveFilter || c.ejecutivoId === selectedExecutiveFilter;
      if (!match) return false;
    }
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      const matchName = c.razonSocial.toLowerCase().includes(q) || c.nombreFantasia.toLowerCase().includes(q) || c.rut.toLowerCase().includes(q);
      if (!matchName) return false;
    }
    return true;
  });

  const handleReassign = async (client: Client, execName: string) => {
    const targetExec = executives.find(e => e.name === execName);
    setAssigningId(client.id);
    try {
      await onAssignClient(client, execName, targetExec?.id);
    } finally {
      setAssigningId(null);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-fade-in font-sans">
      <div className="bg-[#ffffff] rounded-[16px] border border-[#dde0e6] max-w-5xl w-full p-6 md:p-8 shadow-2xl overflow-y-auto max-h-[92vh]">
        
        {/* Modal Header */}
        <div className="flex items-start justify-between pb-4 border-b border-[#dde0e6] mb-6">
          <div className="flex items-center gap-3">
            <span className="p-2 bg-[#f3f4f6] text-[#074ce0] rounded-[8px] text-xl border border-[#dde0e6]">
              ⚡
            </span>
            <div>
              <div className="flex items-center gap-2 mb-0.5">
                <span className="text-[10px] font-mono font-semibold uppercase text-[#074ce0] tracking-wider">
                  Consola de Gerencia Comercial
                </span>
              </div>
              <h3 className="font-display text-xl font-bold text-[#16191f] tracking-tight">
                Asignación y Distribución de Cartera a Ejecutivos de Cuentas
              </h3>
              <p className="text-xs text-[#454c58] mt-0.5">
                Reasigne clientes y sucursales. Cada ejecutivo solo tendrá visibilidad de las cuentas asignadas.
              </p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="p-1.5 text-[#454c58] hover:text-[#16191f] rounded-[6px] hover:bg-[#f3f4f6] text-base"
          >
            ✕
          </button>
        </div>

        {/* Executive Workload Cards */}
        <div className="mb-6">
          <h4 className="text-xs font-mono font-semibold uppercase tracking-wider text-[#454c58] mb-3">
            Carga de Cuentas & Rendimiento por Ejecutivo ({executives.length})
          </h4>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {execStats.map(({ exec, clientsCount, branchesCount, cotizado }) => {
              const isSelected = selectedExecutiveFilter === exec.name;

              return (
                <div
                  key={exec.id}
                  onClick={() => setSelectedExecutiveFilter(isSelected ? 'all' : exec.name)}
                  className={`p-4 rounded-[10px] border cursor-pointer transition flex flex-col justify-between ${
                    isSelected
                      ? 'bg-[#ffffff] border-[#074ce0] ring-1 ring-[#074ce0] shadow-xs'
                      : 'bg-[#fcfcfd] border-[#dde0e6] hover:border-[#c7cbd3]'
                  }`}
                >
                  <div>
                    <div className="flex items-center gap-2 mb-2">
                      <span className="w-7 h-7 rounded-[6px] bg-[#f3f4f6] text-[#074ce0] border border-[#dde0e6] flex items-center justify-center font-bold text-xs">
                        💼
                      </span>
                      <div className="overflow-hidden">
                        <h5 className="font-display font-bold text-xs text-[#16191f] truncate">{exec.name}</h5>
                        <p className="text-[10px] text-[#454c58] truncate">{exec.zone || 'Ejecutivo Comercial'}</p>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2 mt-3 pt-3 border-t border-[#dde0e6] text-[11px]">
                      <div>
                        <span className="text-[#454c58] block text-[10px]">Clientes (RUT)</span>
                        <span className="font-display font-bold text-[#16191f]">{clientsCount} cuentas</span>
                      </div>
                      <div>
                        <span className="text-[#454c58] block text-[10px]">Sucursales</span>
                        <span className="font-display font-bold text-[#16191f]">{branchesCount} locales</span>
                      </div>
                    </div>
                  </div>

                  <div className="mt-3 pt-2 border-t border-[#dde0e6] flex justify-between items-center text-[10px]">
                    <span className="text-[#454c58]">Cotizado:</span>
                    <span className="font-semibold text-[#074ce0]">{formatCLP(cotizado)}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Filter and Search */}
        <div className="bg-[#f3f4f6] p-3 rounded-[10px] border border-[#dde0e6] mb-4 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="relative flex-1 w-full">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[#454c58] text-xs">🔍</span>
            <input
              type="text"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="Filtrar por RUT o Razón Social para reasignar..."
              className="dp-input w-full pl-8 pr-3 py-1.5 text-xs"
            />
          </div>

          <div className="flex items-center gap-2">
            {selectedExecutiveFilter !== 'all' && (
              <button
                onClick={() => setSelectedExecutiveFilter('all')}
                className="dp-btn-secondary text-xs py-1 px-2.5"
              >
                Ver Todos ({clients.length})
              </button>
            )}
            <span className="text-xs text-[#454c58] font-mono">
              {displayedClients.length} cuentas
            </span>
          </div>
        </div>

        {/* Client Reassignment Table */}
        <div className="border border-[#dde0e6] rounded-[10px] overflow-hidden shadow-xs">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-[#f3f4f6] text-[#454c58] font-mono font-semibold uppercase text-[10px] border-b border-[#dde0e6]">
                <th className="p-3">Cliente (Razón Social & RUT)</th>
                <th className="p-3">Tipo & Sedes</th>
                <th className="p-3">Pipeline Cotizado</th>
                <th className="p-3">Ejecutivo Asignado</th>
                <th className="p-3 text-right">Reasignar a</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#dde0e6]">
              {displayedClients.map(client => {
                const clientBranches = branches.filter(b => b.clientId === client.id);
                const cotizado = clientBranches.reduce((acc, b) => acc + (b.montoCotizadoTotal || 0), 0);
                const isAssigning = assigningId === client.id;

                return (
                  <tr key={client.id} className="hover:bg-[#fcfcfd] transition-colors">
                    <td className="p-3">
                      <div className="font-display font-bold text-xs text-[#16191f]">{client.razonSocial}</div>
                      <div className="text-[11px] text-[#454c58] font-mono">{client.rut}</div>
                    </td>

                    <td className="p-3">
                      <span className="text-xs text-[#16191f]">
                        {client.tipo === 'multisucursal' ? '🏢 Multisucursal' : '🏬 Única'}
                      </span>
                      <span className="text-[11px] text-[#454c58] block">
                        {clientBranches.length} locales
                      </span>
                    </td>

                    <td className="p-3">
                      <div className="font-semibold text-xs text-[#074ce0]">{formatCLP(cotizado)}</div>
                    </td>

                    <td className="p-3">
                      <div className="flex items-center gap-1.5 font-semibold text-xs text-[#16191f]">
                        <span>💼</span>
                        <span>{client.ejecutivoNombre || 'Sin Asignar'}</span>
                      </div>
                    </td>

                    <td className="p-3 text-right">
                      <select
                        disabled={isAssigning}
                        value={client.ejecutivoNombre || ''}
                        onChange={(e) => handleReassign(client, e.target.value)}
                        className="dp-input px-2.5 py-1 text-xs font-medium cursor-pointer"
                      >
                        <option value="">Seleccionar Ejecutivo...</option>
                        {executives.map(ex => (
                          <option key={ex.id} value={ex.name}>
                            {ex.name}
                          </option>
                        ))}
                      </select>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Modal Footer */}
        <div className="mt-6 pt-4 border-t border-[#dde0e6] flex items-center justify-between">
          <span className="text-[11px] text-[#454c58]">
            Cambios guardados inmediatamente en base de datos local
          </span>
          <button
            onClick={onClose}
            className="dp-btn-primary text-xs py-2 px-5"
          >
            Listo / Cerrar Consola
          </button>
        </div>

      </div>
    </div>
  );
}
