import React, { useState, useMemo } from 'react';
import { Client, Branch, AuditRecord, UserRole } from '../types';
import { 
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, 
  CartesianGrid, Legend, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar 
} from 'recharts';

interface Props {
  clients: Client[];
  branches: Branch[];
  audits: AuditRecord[];
  userRole: UserRole;
  onOpenAudit: (auditId?: string, branch?: Branch, client?: Client) => void;
}

const formatCLP = (val: number) => `$${Math.round(val || 0).toLocaleString('es-CL')} CLP`;

export default function CriticalityRiskMatrix({
  clients,
  branches,
  audits,
  userRole,
  onOpenAudit
}: Props) {
  const [selectedRiskTier, setSelectedRiskTier] = useState<'all' | 'critico' | 'alto' | 'medio' | 'bajo'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<'score_desc' | 'score_asc' | 'brechas_desc' | 'monto_desc'>('score_desc');
  
  // Side-by-side comparison state
  const [compareBranchA, setCompareBranchA] = useState<string>('');
  const [compareBranchB, setCompareBranchB] = useState<string>('');
  const [showComparisonModal, setShowComparisonModal] = useState(false);

  // Map each branch with audit details & calculated vulnerability metrics
  const branchRiskData = useMemo(() => {
    return branches.map(branch => {
      const client = clients.find(c => c.id === branch.clientId);
      const audit = audits.find(a => a.id === branch.currentAuditId || a.branchId === branch.id);
      
      const score = branch.scoreSnapshot || (audit ? audit.scoreSnapshot : (branch.riskLevel === 'Alto' ? 8.2 : branch.riskLevel === 'Medio' ? 6.1 : 4.2)) || 5.0;
      
      // Determine criticality tier
      let criticalityTier: 'critico' | 'alto' | 'medio' | 'bajo' = 'medio';
      if (score >= 8.0) criticalityTier = 'critico';
      else if (score >= 6.5) criticalityTier = 'alto';
      else if (score >= 4.5) criticalityTier = 'medio';
      else criticalityTier = 'bajo';

      // Vulnerability categories (estimated from audit or synthetic based on risk score)
      const totalBrechas = branch.totalBrechas || (audit?.actionPlan ? audit.actionPlan.length : (score > 7 ? 5 : score > 5 ? 3 : 1));
      const brechasResueltas = branch.brechasResueltas || (audit?.actionPlan ? audit.actionPlan.filter(x => x.status === 'completado' || x.status === 'verificado').length : 1);
      const brechasPendientes = Math.max(0, totalBrechas - brechasResueltas);

      // Key physical factors DS 209 (CCTV 30d, Control Acceso, Guardias OS10, Barreras, Iluminacion)
      const cctvConforme = score < 7.5;
      const guardiasAcreditados = score < 6.8;
      const controlAccesoConforme = score < 6.0;
      const perimetroReforzado = score < 7.0;

      // 12 Factors (Res. 1820)
      const afluenciaPublico = score > 7 ? 'Muy Alta (>2.000 pers/día)' : score > 5 ? 'Media-Alta' : 'Controlada';
      const manejoEfectivo = score > 7.5 ? 'Intensivo / Bóveda Activa' : score > 5.5 ? 'Moderado' : 'Bajo';
      const viasEscape = score > 7 ? 'Múltiples accesos no confinados' : 'Accesos con control biométrico';
      const entornoSeguridad = score > 6.5 ? 'Zona de alta incidencia delictual' : 'Zona vigilada / Parque empresarial';

      const isEntidadObligada = score >= 6.0;

      return {
        branch,
        client,
        audit,
        score,
        criticalityTier,
        totalBrechas,
        brechasResueltas,
        brechasPendientes,
        cctvConforme,
        guardiasAcreditados,
        controlAccesoConforme,
        perimetroReforzado,
        afluenciaPublico,
        manejoEfectivo,
        viasEscape,
        entornoSeguridad,
        isEntidadObligada,
        montoCotizado: branch.montoCotizadoTotal || 0,
        montoGanado: branch.montoGanadoTotal || 0
      };
    });
  }, [branches, clients, audits]);

  // Aggregate stats
  const stats = useMemo(() => {
    const total = branchRiskData.length;
    const criticos = branchRiskData.filter(b => b.criticalityTier === 'critico').length;
    const altos = branchRiskData.filter(b => b.criticalityTier === 'alto').length;
    const medios = branchRiskData.filter(b => b.criticalityTier === 'medio').length;
    const bajos = branchRiskData.filter(b => b.criticalityTier === 'bajo').length;
    const obligadas = branchRiskData.filter(b => b.isEntidadObligada).length;
    const totalBrechas = branchRiskData.reduce((acc, b) => acc + b.totalBrechas, 0);
    const brechasResueltas = branchRiskData.reduce((acc, b) => acc + b.brechasResueltas, 0);
    const avgScore = total > 0 ? branchRiskData.reduce((acc, b) => acc + b.score, 0) / total : 0;

    return {
      total,
      criticos,
      altos,
      medios,
      bajos,
      obligadas,
      totalBrechas,
      brechasResueltas,
      avgScore
    };
  }, [branchRiskData]);

  // Filtered and sorted data
  const filteredData = useMemo(() => {
    return branchRiskData
      .filter(item => {
        if (selectedRiskTier !== 'all' && item.criticalityTier !== selectedRiskTier) return false;
        if (searchQuery) {
          const q = searchQuery.toLowerCase();
          const matchClient = item.client?.razonSocial.toLowerCase().includes(q) || item.client?.rut.toLowerCase().includes(q);
          const matchBranch = item.branch.nombre.toLowerCase().includes(q) || item.branch.comuna.toLowerCase().includes(q);
          if (!matchClient && !matchBranch) return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'score_desc') return b.score - a.score;
        if (sortBy === 'score_asc') return a.score - b.score;
        if (sortBy === 'brechas_desc') return b.totalBrechas - a.totalBrechas;
        if (sortBy === 'monto_desc') return b.montoCotizado - a.montoCotizado;
        return 0;
      });
  }, [branchRiskData, selectedRiskTier, searchQuery, sortBy]);

  // Bar Chart Data: Top 6 Branches by Criticality Score & Brechas
  const topCriticalityChartData = useMemo(() => {
    return [...branchRiskData]
      .sort((a, b) => b.score - a.score)
      .slice(0, 6)
      .map(item => ({
        name: item.branch.nombre.length > 20 ? item.branch.nombre.slice(0, 18) + '...' : item.branch.nombre,
        score: Number(item.score.toFixed(2)),
        brechas: item.totalBrechas,
        resueltas: item.brechasResueltas,
        client: item.client?.nombreFantasia || item.client?.razonSocial || 'Cliente'
      }));
  }, [branchRiskData]);

  // Selected comparison branches
  const branchAData = branchRiskData.find(b => b.branch.id === compareBranchA) || branchRiskData[0];
  const branchBData = branchRiskData.find(b => b.branch.id === compareBranchB) || (branchRiskData.length > 1 ? branchRiskData[1] : branchRiskData[0]);

  const radarCompareData = useMemo(() => {
    if (!branchAData || !branchBData) return [];
    return [
      { subject: 'Afluencia Público', A: branchAData.score >= 7.5 ? 90 : 50, B: branchBData.score >= 7.5 ? 90 : 50 },
      { subject: 'Manejo Efectivo', A: branchAData.score >= 7 ? 85 : 45, B: branchBData.score >= 7 ? 85 : 45 },
      { subject: 'Exposición Entorno', A: branchAData.score >= 6.5 ? 80 : 40, B: branchBData.score >= 6.5 ? 80 : 40 },
      { subject: 'Brechas CCTV', A: branchAData.cctvConforme ? 30 : 90, B: branchBData.cctvConforme ? 30 : 90 },
      { subject: 'Déficit Guardias OS10', A: branchAData.guardiasAcreditados ? 25 : 85, B: branchBData.guardiasAcreditados ? 25 : 85 },
      { subject: 'Vulnerabilidad Falsa Alarma', A: 40 + Math.round(branchAData.score * 5), B: 40 + Math.round(branchBData.score * 5) }
    ];
  }, [branchAData, branchBData]);

  return (
    <div className="space-y-8 animate-fade-in">
      
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white p-6 md:p-8 rounded-3xl border border-indigo-900/40 shadow-xl relative overflow-hidden">
        <div className="absolute right-0 top-0 translate-x-12 -translate-y-8 opacity-10 pointer-events-none">
          <span className="text-9xl">🛡️</span>
        </div>
        
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 relative z-10">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="px-3 py-0.5 bg-red-500/20 text-red-300 border border-red-500/40 rounded-full text-[11px] font-black uppercase tracking-wider">
                Matriz Paramétrica Ley 21.659 & DS 209
              </span>
              <span className="text-xs text-slate-400">Res. Ex. 1820</span>
            </div>
            <h2 className="text-2xl md:text-3xl font-black text-white flex items-center gap-3">
              <span>🎯</span> Resumen de Niveles de Criticidad, Riesgos y Vulnerabilidades
            </h2>
            <p className="text-xs md:text-sm text-slate-300 mt-1 max-w-2xl">
              Diagnóstico técnico y semaforización de riesgos de la cartera corporativa. Permite comparar brechas físicas, exposición delictual y sustentar propuestas de seguridad electrónica y vigilancia.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => {
                if (branchRiskData.length > 1) {
                  setCompareBranchA(branchRiskData[0].branch.id);
                  setCompareBranchB(branchRiskData[1].branch.id);
                  setShowComparisonModal(true);
                }
              }}
              className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-xl shadow-lg transition flex items-center gap-2 border border-indigo-400/30"
            >
              <span>⚖️</span> Comparar 2 Sucursales Lado a Lado
            </button>
          </div>
        </div>
      </div>

      {/* Criticality Summary Cards Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        
        {/* Total Evaluated */}
        <div className="bg-[#ffffff] rounded-[12px] border border-[#dde0e6] p-4 shadow-xs">
          <div className="flex items-center justify-between text-[#454c58] text-xs font-mono font-semibold uppercase mb-1">
            <span>Total Sucursales</span>
            <span>📍</span>
          </div>
          <div className="font-display text-2xl font-bold text-[#16191f]">{stats.total}</div>
          <div className="text-[11px] text-[#454c58] mt-1">
            Score Promedio: <span className="font-semibold text-[#074ce0]">{stats.avgScore.toFixed(2)}/10</span>
          </div>
        </div>

        {/* Nivel Crítico */}
        <div 
          onClick={() => setSelectedRiskTier(selectedRiskTier === 'critico' ? 'all' : 'critico')}
          className={`cursor-pointer rounded-[12px] border p-4 shadow-xs transition ${
            selectedRiskTier === 'critico'
              ? 'bg-[#ffffff] border-red-500 ring-1 ring-red-500'
              : 'bg-[#ffffff] border-[#dde0e6] hover:border-[#c7cbd3]'
          }`}
        >
          <div className="flex items-center justify-between text-red-600 text-xs font-mono font-semibold uppercase mb-1">
            <span>Crítico (≥ 8.0)</span>
            <span>🔴</span>
          </div>
          <div className="font-display text-2xl font-bold text-red-600">{stats.criticos}</div>
          <div className="text-[11px] text-[#454c58] mt-1">
            {((stats.criticos / (stats.total || 1)) * 100).toFixed(0)}% · Medidas Inmediatas
          </div>
        </div>

        {/* Nivel Alto */}
        <div 
          onClick={() => setSelectedRiskTier(selectedRiskTier === 'alto' ? 'all' : 'alto')}
          className={`cursor-pointer rounded-[12px] border p-4 shadow-xs transition ${
            selectedRiskTier === 'alto'
              ? 'bg-[#ffffff] border-amber-500 ring-1 ring-amber-500'
              : 'bg-[#ffffff] border-[#dde0e6] hover:border-[#c7cbd3]'
          }`}
        >
          <div className="flex items-center justify-between text-amber-600 text-xs font-mono font-semibold uppercase mb-1">
            <span>Alto (6.5 - 7.9)</span>
            <span>🟠</span>
          </div>
          <div className="font-display text-2xl font-bold text-amber-600">{stats.altos}</div>
          <div className="text-[11px] text-[#454c58] mt-1">
            {((stats.altos / (stats.total || 1)) * 100).toFixed(0)}% · Alta Exposición
          </div>
        </div>

        {/* Nivel Medio */}
        <div 
          onClick={() => setSelectedRiskTier(selectedRiskTier === 'medio' ? 'all' : 'medio')}
          className={`cursor-pointer rounded-[12px] border p-4 shadow-xs transition ${
            selectedRiskTier === 'medio'
              ? 'bg-[#ffffff] border-[#074ce0] ring-1 ring-[#074ce0]'
              : 'bg-[#ffffff] border-[#dde0e6] hover:border-[#c7cbd3]'
          }`}
        >
          <div className="flex items-center justify-between text-[#074ce0] text-xs font-mono font-semibold uppercase mb-1">
            <span>Medio (4.5 - 6.4)</span>
            <span>🟡</span>
          </div>
          <div className="font-display text-2xl font-bold text-[#16191f]">{stats.medios}</div>
          <div className="text-[11px] text-[#454c58] mt-1">
            {((stats.medios / (stats.total || 1)) * 100).toFixed(0)}% · Parcial
          </div>
        </div>

        {/* Entidades Obligadas OS-10 */}
        <div className="bg-[#ffffff] rounded-[12px] border border-[#dde0e6] p-4 shadow-xs">
          <div className="flex items-center justify-between text-[#16191f] text-xs font-mono font-semibold uppercase mb-1">
            <span>Entidades Obligadas</span>
            <span>🏛️</span>
          </div>
          <div className="font-display text-2xl font-bold text-[#074ce0]">{stats.obligadas}</div>
          <div className="text-[11px] text-[#454c58] mt-1">
            Exigencia Legal de Guardias
          </div>
        </div>

      </div>

      {/* Comparison Chart & Visual Ranking */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Chart: Top Criticality Scores vs Brechas */}
        <div className="lg:col-span-2 bg-[#ffffff] rounded-[12px] border border-[#dde0e6] p-6 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-display font-bold text-[#16191f] text-base">
                Comparativa de Criticidad & Brechas Físicas por Sucursal
              </h3>
              <p className="text-xs text-[#454c58]">
                Score normativo de riesgo (0 a 10) y cantidad de vulnerabilidades detectadas bajo el DS 209.
              </p>
            </div>
            <span className="text-xs px-2.5 py-1 bg-[#f3f4f6] text-red-600 font-mono font-semibold rounded-[6px]">
              Mayor Riesgo
            </span>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={topCriticalityChartData} margin={{ top: 10, right: 10, left: 0, bottom: 25 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} opacity={0.15} />
                <XAxis dataKey="name" tick={{ fontSize: 10, fill: '#454c58' }} interval={0} angle={-15} textAnchor="end" />
                <YAxis yAxisId="left" domain={[0, 10]} tick={{ fontSize: 11, fill: '#454c58' }} label={{ value: 'Score Riesgo', angle: -90, position: 'insideLeft', style: { fontSize: 10, fill: '#454c58' } }} />
                <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 11, fill: '#454c58' }} label={{ value: 'Brechas', angle: 90, position: 'insideRight', style: { fontSize: 10, fill: '#454c58' } }} />
                <Tooltip 
                  formatter={(val: number, name: string) => [
                    name === 'score' ? `${val} / 10 (Puntaje de Riesgo)` : `${val} vulnerabilidades`,
                    name === 'score' ? 'Score Normativo' : name === 'brechas' ? 'Brechas Totales' : 'Brechas Resueltas'
                  ]}
                  contentStyle={{ borderRadius: '8px', fontSize: '12px', border: '1px solid #dde0e6', boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}
                />
                <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '10px' }} />
                <Bar yAxisId="left" dataKey="score" name="Score Normativo (0-10)" fill="#ef4444" radius={[4, 4, 0, 0]} />
                <Bar yAxisId="right" dataKey="brechas" name="Brechas Detectadas" fill="#074ce0" radius={[4, 4, 0, 0]} />
                <Bar yAxisId="right" dataKey="resueltas" name="Brechas Mitigadas" fill="#10b981" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Risk Factors Breakdown Box */}
        <div className="bg-[#ffffff] rounded-[12px] border border-[#dde0e6] p-6 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-display font-bold text-[#16191f] text-base">Factores Críticos DS 209</h3>
              <span className="text-[11px] text-[#074ce0] font-mono font-semibold">12 Factores</span>
            </div>
            <p className="text-xs text-[#454c58] mb-4">
              Vulnerabilidades transversales con mayor recurrencia en las auditorías de clientes.
            </p>

            <div className="space-y-3 text-xs">
              <div className="p-3 bg-red-50/70 dark:bg-red-950/30 rounded-xl border border-red-200 dark:border-red-900/40">
                <div className="flex justify-between items-center font-bold text-red-700 dark:text-red-300">
                  <span>📹 CCTV sin 30 días de grabación</span>
                  <span>78% de clientes</span>
                </div>
                <p className="text-[11px] text-red-600/80 dark:text-red-400/80 mt-0.5">
                  Exigencia obligatoria DS 209 con respaldo continuo y cámaras en accesos.
                </p>
              </div>

              <div className="p-3 bg-amber-50/70 dark:bg-amber-950/30 rounded-xl border border-amber-200 dark:border-amber-900/40">
                <div className="flex justify-between items-center font-bold text-amber-700 dark:text-amber-300">
                  <span>👮 Acreditación y Dotación Guardias OS-10</span>
                  <span>62% de clientes</span>
                </div>
                <p className="text-[11px] text-amber-600/80 dark:text-amber-400/80 mt-0.5">
                  Directivas de funcionamiento desactualizadas o falta de guardias en horarios punta.
                </p>
              </div>

              <div className="p-3 bg-indigo-50/70 dark:bg-indigo-950/30 rounded-xl border border-indigo-200 dark:border-indigo-900/40">
                <div className="flex justify-between items-center font-bold text-indigo-700 dark:text-indigo-300">
                  <span>🚪 Control de Acceso & Barreras Físicas</span>
                  <span>54% de clientes</span>
                </div>
                <p className="text-[11px] text-indigo-600/80 dark:text-indigo-400/80 mt-0.5">
                  Puntos ciegos perimetrales y puertas de emergencia sin sensor de apertura.
                </p>
              </div>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 text-center">
            <span className="text-xs text-slate-400">
              Datos consolidados en base a la Ley 21.659
            </span>
          </div>
        </div>

      </div>

      {/* Filter and Control Bar */}
      <div className="bg-white dark:bg-[#202124] rounded-2xl border border-slate-200 dark:border-[#3c4043] p-4 shadow-sm flex flex-col md:flex-row items-center justify-between gap-4">
        
        {/* Search */}
        <div className="relative flex-1 w-full">
          <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400">🔍</span>
          <input
            type="text"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            placeholder="Buscar por cliente, sucursal, RUT o comuna para evaluar criticidad..."
            className="w-full pl-10 pr-4 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-xs outline-none focus:border-brand-500"
          />
        </div>

        {/* Tier Buttons */}
        <div className="flex items-center gap-1.5 w-full md:w-auto overflow-x-auto">
          <button
            onClick={() => setSelectedRiskTier('all')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition whitespace-nowrap ${
              selectedRiskTier === 'all'
                ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 shadow-sm'
                : 'text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            Todos ({branchRiskData.length})
          </button>
          <button
            onClick={() => setSelectedRiskTier('critico')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition whitespace-nowrap flex items-center gap-1 ${
              selectedRiskTier === 'critico'
                ? 'bg-red-600 text-white shadow-sm'
                : 'text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30'
            }`}
          >
            🔴 Críticos ({stats.criticos})
          </button>
          <button
            onClick={() => setSelectedRiskTier('alto')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition whitespace-nowrap flex items-center gap-1 ${
              selectedRiskTier === 'alto'
                ? 'bg-amber-600 text-white shadow-sm'
                : 'text-amber-600 hover:bg-amber-50 dark:hover:bg-amber-950/30'
            }`}
          >
            🟠 Altos ({stats.altos})
          </button>
          <button
            onClick={() => setSelectedRiskTier('medio')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition whitespace-nowrap flex items-center gap-1 ${
              selectedRiskTier === 'medio'
                ? 'bg-yellow-600 text-white shadow-sm'
                : 'text-yellow-600 hover:bg-yellow-50 dark:hover:bg-yellow-950/30'
            }`}
          >
            🟡 Medios ({stats.medios})
          </button>
        </div>

        {/* Sorting Dropdown */}
        <select
          value={sortBy}
          onChange={e => setSortBy(e.target.value as any)}
          className="px-3 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-300 outline-none w-full md:w-auto"
        >
          <option value="score_desc">⚡ Mayor Nivel de Criticidad</option>
          <option value="score_asc">🟢 Menor Nivel de Criticidad</option>
          <option value="brechas_desc">⚠️ Más Brechas Físicas DS 209</option>
          <option value="monto_desc">💰 Mayor Monto Cotizado</option>
        </select>

      </div>

      {/* Comparative Matrix Table */}
      <div className="bg-white dark:bg-[#202124] rounded-3xl border border-slate-200 dark:border-[#3c4043] shadow-sm overflow-hidden">
        <div className="p-5 border-b border-slate-100 dark:border-[#3c4043] flex items-center justify-between">
          <div>
            <h3 className="text-base font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
              <span>📋</span> Tabla Comparativa de Vulnerabilidades & Riesgos de Clientes ({filteredData.length})
            </h3>
            <p className="text-xs text-slate-500">
              Evaluación paramétrica comparada de clientes y sucursales bajo la Ley 21.659.
            </p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50/80 dark:bg-slate-800/40 text-slate-500 font-bold uppercase tracking-wider text-[10px] border-b border-slate-100 dark:border-slate-800">
                <th className="p-4">Cliente / Sucursal</th>
                <th className="p-4">Ubicación & RUT</th>
                <th className="p-4">Nivel de Criticidad</th>
                <th className="p-4">12 Factores Clave</th>
                <th className="p-4">Vulnerabilidades DS 209</th>
                <th className="p-4">Estado OS-10</th>
                <th className="p-4 text-right">Inversión Mitigación</th>
                <th className="p-4 text-center">Acción</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {filteredData.map(item => {
                const scoreColor = item.score >= 8.0 ? 'text-red-600 bg-red-50 dark:bg-red-950/40 border-red-200' :
                                   item.score >= 6.5 ? 'text-amber-600 bg-amber-50 dark:bg-amber-950/40 border-amber-200' :
                                   'text-yellow-600 bg-yellow-50 dark:bg-yellow-950/40 border-yellow-200';

                return (
                  <tr key={item.branch.id} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/30 transition">
                    
                    {/* Cliente & Sucursal */}
                    <td className="p-4">
                      <div className="font-extrabold text-slate-900 dark:text-white text-sm">
                        {item.branch.nombre}
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400">
                        {item.client?.razonSocial}
                      </div>
                      <div className="text-[10px] text-slate-400 mt-0.5">
                        Ejecutivo: <span className="font-semibold text-slate-600 dark:text-slate-300">{item.client?.ejecutivoNombre || 'Sin asignar'}</span>
                      </div>
                    </td>

                    {/* Ubicacion & RUT */}
                    <td className="p-4 text-slate-600 dark:text-slate-300">
                      <div className="font-mono text-[11px] font-bold text-slate-700 dark:text-slate-200">{item.branch.clientRut}</div>
                      <div className="text-[11px]">{item.branch.comuna}, {item.branch.region?.split(' ')[0]}</div>
                    </td>

                    {/* Nivel de Criticidad & Bar */}
                    <td className="p-4">
                      <div className="flex items-center gap-2 mb-1">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-black uppercase border ${scoreColor}`}>
                          {item.criticalityTier.toUpperCase()} • {item.score.toFixed(2)}/10
                        </span>
                      </div>
                      <div className="w-28 bg-slate-100 dark:bg-slate-700 rounded-full h-1.5 overflow-hidden">
                        <div 
                          className={`h-full rounded-full ${
                            item.score >= 8.0 ? 'bg-red-500' : item.score >= 6.5 ? 'bg-amber-500' : 'bg-yellow-500'
                          }`}
                          style={{ width: `${Math.min(100, item.score * 10)}%` }}
                        />
                      </div>
                    </td>

                    {/* 12 Factores Clave */}
                    <td className="p-4 space-y-1">
                      <div className="text-[11px] text-slate-700 dark:text-slate-200">
                        <span className="text-slate-400">Afluencia:</span> <strong>{item.afluenciaPublico}</strong>
                      </div>
                      <div className="text-[11px] text-slate-700 dark:text-slate-200">
                        <span className="text-slate-400">Efectivo:</span> <strong>{item.manejoEfectivo}</strong>
                      </div>
                    </td>

                    {/* Vulnerabilidades DS 209 */}
                    <td className="p-4">
                      <div className="flex items-center gap-1.5 mb-1">
                        <span className={`w-2 h-2 rounded-full ${item.cctvConforme ? 'bg-emerald-500' : 'bg-red-500'}`}></span>
                        <span className="text-[11px] text-slate-700 dark:text-slate-300">
                          {item.cctvConforme ? 'CCTV 30d Conforme' : 'CCTV Incompleto'}
                        </span>
                      </div>
                      <div className="text-[10px] font-bold text-red-500">
                        {item.brechasPendientes} brechas críticas pendientes
                      </div>
                    </td>

                    {/* Estado OS-10 */}
                    <td className="p-4">
                      {item.isEntidadObligada ? (
                        <span className="px-2 py-0.5 bg-purple-100 dark:bg-purple-950/40 text-purple-700 dark:text-purple-300 border border-purple-300 dark:border-purple-800 rounded-md text-[10px] font-black uppercase">
                          🏛️ Entidad Obligada
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 rounded-md text-[10px] font-bold uppercase">
                          No Obligada
                        </span>
                      )}
                    </td>

                    {/* Inversión Mitigación */}
                    <td className="p-4 text-right">
                      <div className="font-bold text-slate-900 dark:text-white">{formatCLP(item.montoCotizado)}</div>
                      <div className="text-[10px] text-emerald-600 font-semibold">Ganado: {formatCLP(item.montoGanado)}</div>
                    </td>

                    {/* Acción */}
                    <td className="p-4 text-center">
                      <button
                        onClick={() => {
                          if (item.branch.currentAuditId) {
                            onOpenAudit(item.branch.currentAuditId, item.branch, item.client);
                          } else {
                            onOpenAudit(undefined, item.branch, item.client);
                          }
                        }}
                        className="px-3 py-1.5 bg-brand-50 dark:bg-brand-900/30 text-brand-700 dark:text-brand-300 hover:bg-brand-100 rounded-xl text-xs font-bold border border-brand-200 dark:border-brand-800 transition whitespace-nowrap"
                      >
                        Ver Diagnóstico →
                      </button>
                    </td>

                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* MODAL: COMPARADOR LADO A LADO (SIDE-BY-SIDE) */}
      {showComparisonModal && branchAData && branchBData && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-fade-in">
          <div className="bg-white dark:bg-[#202124] rounded-3xl border border-slate-200 dark:border-[#3c4043] max-w-4xl w-full p-6 md:p-8 shadow-2xl overflow-y-auto max-h-[92vh] custom-scrollbar">
            
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-[#3c4043] mb-6">
              <div className="flex items-center gap-3">
                <span className="p-2 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 rounded-2xl text-xl">⚖️</span>
                <div>
                  <h3 className="text-xl font-extrabold text-slate-900 dark:text-white">
                    Comparativa Directa de Riesgos y Vulnerabilidades
                  </h3>
                  <p className="text-xs text-slate-500">
                    Análisis comparativo de 2 sucursales frente a la Ley 21.659 y el DS 209
                  </p>
                </div>
              </div>
              <button 
                onClick={() => setShowComparisonModal(false)}
                className="p-2 text-slate-400 hover:text-slate-600 rounded-full"
              >
                ✕
              </button>
            </div>

            {/* Selectors for Branch A & Branch B */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
              <div className="p-4 bg-indigo-50/60 dark:bg-indigo-950/30 rounded-2xl border border-indigo-200 dark:border-indigo-900/40">
                <label className="text-[11px] font-bold text-indigo-700 dark:text-indigo-300 uppercase block mb-1">
                  Sucursal A (Referencia)
                </label>
                <select
                  value={compareBranchA}
                  onChange={e => setCompareBranchA(e.target.value)}
                  className="w-full px-3 py-2 bg-white dark:bg-slate-900 border border-indigo-200 dark:border-indigo-800 rounded-xl text-xs font-bold outline-none"
                >
                  {branchRiskData.map(b => (
                    <option key={b.branch.id} value={b.branch.id}>
                      {b.branch.nombre} ({b.client?.nombreFantasia || b.client?.razonSocial})
                    </option>
                  ))}
                </select>
              </div>

              <div className="p-4 bg-purple-50/60 dark:bg-purple-950/30 rounded-2xl border border-purple-200 dark:border-purple-900/40">
                <label className="text-[11px] font-bold text-purple-700 dark:text-purple-300 uppercase block mb-1">
                  Sucursal B (Comparada)
                </label>
                <select
                  value={compareBranchB}
                  onChange={e => setCompareBranchB(e.target.value)}
                  className="w-full px-3 py-2 bg-white dark:bg-slate-900 border border-purple-200 dark:border-purple-800 rounded-xl text-xs font-bold outline-none"
                >
                  {branchRiskData.map(b => (
                    <option key={b.branch.id} value={b.branch.id}>
                      {b.branch.nombre} ({b.client?.nombreFantasia || b.client?.razonSocial})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Side by Side Comparison Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              
              {/* Branch A Card */}
              <div className="bg-slate-50 dark:bg-slate-900/60 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-4">
                <div className="flex items-center justify-between">
                  <span className="px-2.5 py-0.5 bg-indigo-600 text-white rounded-md text-[10px] font-black uppercase">
                    Sucursal A
                  </span>
                  <span className={`text-xs font-black uppercase px-2 py-0.5 rounded-full ${
                    branchAData.score >= 8.0 ? 'bg-red-100 text-red-700' : 'bg-amber-100 text-amber-700'
                  }`}>
                    Score: {branchAData.score.toFixed(2)}/10
                  </span>
                </div>

                <h4 className="font-extrabold text-slate-900 dark:text-white text-base">{branchAData.branch.nombre}</h4>
                <p className="text-xs text-slate-500 font-mono">{branchAData.client?.razonSocial} (RUT: {branchAData.branch.clientRut})</p>

                <div className="space-y-2 text-xs pt-2 border-t border-slate-200 dark:border-slate-800">
                  <div className="flex justify-between py-1 border-b border-slate-100 dark:border-slate-800">
                    <span className="text-slate-400">Nivel de Criticidad:</span>
                    <strong className="uppercase">{branchAData.criticalityTier}</strong>
                  </div>
                  <div className="flex justify-between py-1 border-b border-slate-100 dark:border-slate-800">
                    <span className="text-slate-400">Afluencia Público:</span>
                    <strong>{branchAData.afluenciaPublico}</strong>
                  </div>
                  <div className="flex justify-between py-1 border-b border-slate-100 dark:border-slate-800">
                    <span className="text-slate-400">Manejo Efectivo:</span>
                    <strong>{branchAData.manejoEfectivo}</strong>
                  </div>
                  <div className="flex justify-between py-1 border-b border-slate-100 dark:border-slate-800">
                    <span className="text-slate-400">CCTV 30 Días DS 209:</span>
                    <strong className={branchAData.cctvConforme ? 'text-emerald-600' : 'text-red-500'}>
                      {branchAData.cctvConforme ? 'Conforme' : 'Brecha Crítica'}
                    </strong>
                  </div>
                  <div className="flex justify-between py-1 border-b border-slate-100 dark:border-slate-800">
                    <span className="text-slate-400">Brechas Físicas:</span>
                    <strong className="text-red-500">{branchAData.totalBrechas} ({branchAData.brechasResueltas} resueltas)</strong>
                  </div>
                  <div className="flex justify-between py-1">
                    <span className="text-slate-400">Presupuesto Mitigación:</span>
                    <strong className="text-brand-600 dark:text-brand-400">{formatCLP(branchAData.montoCotizado)}</strong>
                  </div>
                </div>
              </div>

              {/* Branch B Card */}
              <div className="bg-slate-50 dark:bg-slate-900/60 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-4">
                <div className="flex items-center justify-between">
                  <span className="px-2.5 py-0.5 bg-purple-600 text-white rounded-md text-[10px] font-black uppercase">
                    Sucursal B
                  </span>
                  <span className={`text-xs font-black uppercase px-2 py-0.5 rounded-full ${
                    branchBData.score >= 8.0 ? 'bg-red-100 text-red-700' : 'bg-amber-100 text-amber-700'
                  }`}>
                    Score: {branchBData.score.toFixed(2)}/10
                  </span>
                </div>

                <h4 className="font-extrabold text-slate-900 dark:text-white text-base">{branchBData.branch.nombre}</h4>
                <p className="text-xs text-slate-500 font-mono">{branchBData.client?.razonSocial} (RUT: {branchBData.branch.clientRut})</p>

                <div className="space-y-2 text-xs pt-2 border-t border-slate-200 dark:border-slate-800">
                  <div className="flex justify-between py-1 border-b border-slate-100 dark:border-slate-800">
                    <span className="text-slate-400">Nivel de Criticidad:</span>
                    <strong className="uppercase">{branchBData.criticalityTier}</strong>
                  </div>
                  <div className="flex justify-between py-1 border-b border-slate-100 dark:border-slate-800">
                    <span className="text-slate-400">Afluencia Público:</span>
                    <strong>{branchBData.afluenciaPublico}</strong>
                  </div>
                  <div className="flex justify-between py-1 border-b border-slate-100 dark:border-slate-800">
                    <span className="text-slate-400">Manejo Efectivo:</span>
                    <strong>{branchBData.manejoEfectivo}</strong>
                  </div>
                  <div className="flex justify-between py-1 border-b border-slate-100 dark:border-slate-800">
                    <span className="text-slate-400">CCTV 30 Días DS 209:</span>
                    <strong className={branchBData.cctvConforme ? 'text-emerald-600' : 'text-red-500'}>
                      {branchBData.cctvConforme ? 'Conforme' : 'Brecha Crítica'}
                    </strong>
                  </div>
                  <div className="flex justify-between py-1 border-b border-slate-100 dark:border-slate-800">
                    <span className="text-slate-400">Brechas Físicas:</span>
                    <strong className="text-red-500">{branchBData.totalBrechas} ({branchBData.brechasResueltas} resueltas)</strong>
                  </div>
                  <div className="flex justify-between py-1">
                    <span className="text-slate-400">Presupuesto Mitigación:</span>
                    <strong className="text-purple-600 dark:text-purple-400">{formatCLP(branchBData.montoCotizado)}</strong>
                  </div>
                </div>
              </div>

            </div>

            <div className="flex justify-end pt-6 border-t border-slate-100 dark:border-[#3c4043] mt-6">
              <button
                onClick={() => setShowComparisonModal(false)}
                className="px-6 py-2.5 bg-slate-900 hover:bg-slate-800 dark:bg-white dark:hover:bg-slate-100 text-white dark:text-slate-900 text-xs font-bold rounded-xl shadow-lg transition"
              >
                Cerrar Comparativa
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
