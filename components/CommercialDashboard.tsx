import React, { useState, useEffect, useMemo } from 'react';
import { Client, Branch, AuditRecord, UserRole, AppUser, ActionItem } from '../types';
import { 
  getClients, 
  getBranches, 
  saveClient, 
  saveBranch, 
  deleteClient, 
  deleteBranch, 
  getAppUsers,
  saveEnterpriseAudit
} from '../services/databaseService';
import { 
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, 
  PieChart, Pie, Cell, CartesianGrid, Legend 
} from 'recharts';
import CriticalityRiskMatrix from './CriticalityRiskMatrix';
import ExecutiveAssignmentModal from './ExecutiveAssignmentModal';

interface Props {
  userRole: UserRole;
  userName?: string;
  currentUser?: string | null;
  onRoleChange?: (role: UserRole) => void;
  onOpenAudit: (auditId?: string, branch?: Branch, client?: Client) => void;
  onStartNewForBranch: (branch: Branch, client: Client) => void;
  audits: AuditRecord[];
}

const formatCLP = (val: number) => `$${Math.round(val || 0).toLocaleString('es-CL')} CLP`;

const DEFAULT_EXECUTIVES: AppUser[] = [
  {
    id: 'usr_ejecutivo_rodrigo',
    name: 'Rodrigo Santander Palma',
    email: 'ejecutivo@factorprotege.cl',
    role: 'ejecutivo_comercial',
    phone: '+56 9 9123 4402',
    zone: 'Santiago Oriente y Centro (Grandes Cuentas)'
  },
  {
    id: 'usr_ejecutivo_1',
    name: 'Andrés Silva Vergara',
    email: 'andres.silva@factorprotege.cl',
    role: 'ejecutivo_comercial',
    phone: '+56 9 6456 7890',
    zone: 'Grandes Cuentas Retail & Mall'
  },
  {
    id: 'usr_ejecutivo_2',
    name: 'Valentina Gómez Salinas',
    email: 'valentina.ejecutiva@factorprotege.cl',
    role: 'ejecutivo_comercial',
    phone: '+56 9 5567 8901',
    zone: 'Logística, Centros Médicos y Salud'
  },
  {
    id: 'usr_ejecutivo_3',
    name: 'Christian Varas Toledo',
    email: 'christian.varas@factorprotege.cl',
    role: 'ejecutivo_comercial',
    phone: '+56 9 4432 1098',
    zone: 'Centros Industriales y Distribución'
  }
];

export default function CommercialDashboard({
  userRole,
  userName,
  currentUser,
  onRoleChange,
  onOpenAudit,
  onStartNewForBranch,
  audits
}: Props) {
  const [clients, setClients] = useState<Client[]>([]);
  const [branches, setBranches] = useState<Branch[]>([]);
  const [users, setUsers] = useState<AppUser[]>([]);
  const [loading, setLoading] = useState(true);

  // Tab View: Commercial vs Criticality Matrix
  const [activeTab, setActiveTab] = useState<'commercial' | 'criticality_risk'>('commercial');

  // Executive filter / simulation for executive role
  const [simulatedExecutiveName, setSimulatedExecutiveName] = useState<string>('Rodrigo Santander Palma');

  // Modal for Executive Assignment by Gerente
  const [showAssignmentModal, setShowAssignmentModal] = useState(false);

  // Notification Toast for assignments
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Filters state
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTypeFilter, setSelectedTypeFilter] = useState<'all' | 'unica' | 'multisucursal'>('all');
  const [selectedRiskFilter, setSelectedRiskFilter] = useState<'all' | 'Bajo' | 'Medio' | 'Alto'>('all');
  const [selectedRegionFilter, setSelectedRegionFilter] = useState<string>('all');
  const [selectedEjecutivoFilter, setSelectedEjecutivoFilter] = useState<string>('all');
  const [expandedClients, setExpandedClients] = useState<Record<string, boolean>>({});

  // Modals state
  const [showNewClientModal, setShowNewClientModal] = useState(false);
  const [showNewBranchModal, setShowNewBranchModal] = useState(false);
  const [selectedClientForBranch, setSelectedClientForBranch] = useState<Client | null>(null);
  const [selectedBranchDetail, setSelectedBranchDetail] = useState<{ branch: Branch; client?: Client } | null>(null);

  // Forms state for new Client
  const [newClientForm, setNewClientForm] = useState({
    rut: '',
    razonSocial: '',
    nombreFantasia: '',
    giro: 'Comercio Minorista / Retail',
    tipo: 'multisucursal' as 'unica' | 'multisucursal',
    representanteLegal: '',
    contactoPrincipal: '',
    cargoContacto: '',
    email: '',
    telefono: '',
    ejecutivoNombre: 'Rodrigo Santander Palma',
    supervisorNombre: 'Claudia Morales Riquelme',
    sucursalNombre: 'Casa Matriz / Sucursal Principal',
    sucursalComuna: 'Santiago',
    sucursalRegion: 'Región Metropolitana de Santiago',
    sucursalDireccion: ''
  });

  // Forms state for new Branch
  const [newBranchForm, setNewBranchForm] = useState({
    nombre: '',
    codigoSucursal: '',
    esMatriz: false,
    region: 'Región Metropolitana de Santiago',
    comuna: 'Providencia',
    direccion: '',
    encargadoLocal: '',
    cargoEncargado: 'Encargado de Seguridad',
    telefono: '',
    email: ''
  });

  // Show quick toast notification
  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 4000);
  };

  // Reload data
  const loadData = async () => {
    setLoading(true);
    try {
      const [cList, bList, uList] = await Promise.all([
        getClients(),
        getBranches(),
        getAppUsers()
      ]);
      setClients(cList);
      setBranches(bList);
      
      // Merge users with default executives if missing
      const execsFromDb = uList.filter(u => u.role === 'ejecutivo_comercial');
      const allExecs = [...DEFAULT_EXECUTIVES];
      execsFromDb.forEach(dbExec => {
        if (!allExecs.some(e => e.id === dbExec.id || e.name === dbExec.name)) {
          allExecs.push(dbExec);
        }
      });
      setUsers(allExecs);

      // Auto expand all clients by default for rich visualization
      const initialExp: Record<string, boolean> = {};
      cList.forEach(c => { initialExp[c.id] = true; });
      setExpandedClients(initialExp);
    } catch (e) {
      console.error("Error loading enterprise dashboard data", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [audits]);

  // List of active executives
  const executiveUsers = useMemo(() => {
    const list = users.filter(u => u.role === 'ejecutivo_comercial');
    return list.length > 0 ? list : DEFAULT_EXECUTIVES;
  }, [users]);

  // Determine active executive name for role scoping
  const currentExecutiveName = useMemo(() => {
    if (userRole !== 'ejecutivo_comercial') return null;
    if (currentUser && currentUser !== 'Evaluador') {
      const match = executiveUsers.find(e => e.name.toLowerCase() === currentUser.toLowerCase() || currentUser.includes(e.name.split(' ')[0]));
      if (match) return match.name;
    }
    return simulatedExecutiveName;
  }, [userRole, currentUser, simulatedExecutiveName, executiveUsers]);

  // Base list of clients visible for the current role
  // GERENTE & SUPERVISOR: All clients
  // EJECUTIVO: Only clients assigned to him
  const visibleClientsForRole = useMemo(() => {
    if (userRole === 'ejecutivo_comercial') {
      const targetName = currentExecutiveName || simulatedExecutiveName;
      return clients.filter(c => 
        c.ejecutivoNombre === targetName || 
        (c.ejecutivoNombre && targetName && c.ejecutivoNombre.toLowerCase().includes(targetName.split(' ')[0].toLowerCase()))
      );
    }
    return clients;
  }, [clients, userRole, currentExecutiveName, simulatedExecutiveName]);

  const visibleClientIds = useMemo(() => {
    return new Set(visibleClientsForRole.map(c => c.id));
  }, [visibleClientsForRole]);

  // Visible branches for current role
  const visibleBranchesForRole = useMemo(() => {
    return branches.filter(b => visibleClientIds.has(b.clientId));
  }, [branches, visibleClientIds]);

  // Aggregate metrics based ONLY on visible clients for this role
  const metrics = useMemo(() => {
    const totalClients = visibleClientsForRole.length;
    const multiClients = visibleClientsForRole.filter(c => c.tipo === 'multisucursal').length;
    const singleClients = visibleClientsForRole.filter(c => c.tipo === 'unica').length;
    const totalBranches = visibleBranchesForRole.length;

    let totalCotizado = 0;
    let totalGanado = 0;
    let totalPerdido = 0;
    let highRiskBranches = 0;
    let medRiskBranches = 0;
    let lowRiskBranches = 0;

    visibleBranchesForRole.forEach(b => {
      totalCotizado += (b.montoCotizadoTotal || 0);
      totalGanado += (b.montoGanadoTotal || 0);
      totalPerdido += (b.montoPerdidoTotal || 0);

      if (b.riskLevel === 'Alto') highRiskBranches++;
      else if (b.riskLevel === 'Medio') medRiskBranches++;
      else if (b.riskLevel === 'Bajo') lowRiskBranches++;
    });

    const conversionRate = totalCotizado > 0 ? (totalGanado / totalCotizado) * 100 : 0;
    const pendingReviewAudits = audits.filter(a => a.status === 'pending_review' && visibleClientIds.has(a.clientId || '')).length;

    return {
      totalClients,
      multiClients,
      singleClients,
      totalBranches,
      totalCotizado,
      totalGanado,
      totalPerdido,
      conversionRate,
      highRiskBranches,
      medRiskBranches,
      lowRiskBranches,
      pendingReviewAudits
    };
  }, [visibleClientsForRole, visibleBranchesForRole, audits, visibleClientIds]);

  // Unique regions and ejecutivos for filters
  const uniqueRegions = useMemo(() => {
    const set = new Set<string>();
    visibleBranchesForRole.forEach(b => { if (b.region) set.add(b.region); });
    return Array.from(set).sort();
  }, [visibleBranchesForRole]);

  const uniqueEjecutivos = useMemo(() => {
    const set = new Set<string>();
    clients.forEach(c => { if (c.ejecutivoNombre) set.add(c.ejecutivoNombre); });
    return Array.from(set).sort();
  }, [clients]);

  // Filtered clients for list display
  const filteredClients = useMemo(() => {
    return visibleClientsForRole.filter(c => {
      const q = searchQuery.toLowerCase().trim();
      const clientBranches = branches.filter(b => b.clientId === c.id);
      
      const matchesSearch = !q || 
        c.razonSocial.toLowerCase().includes(q) ||
        c.nombreFantasia.toLowerCase().includes(q) ||
        c.rut.toLowerCase().includes(q) ||
        clientBranches.some(b => b.nombre.toLowerCase().includes(q) || b.comuna.toLowerCase().includes(q) || b.direccion.toLowerCase().includes(q));

      const matchesType = selectedTypeFilter === 'all' || c.tipo === selectedTypeFilter;
      
      const matchesEjecutivo = userRole === 'ejecutivo_comercial' || selectedEjecutivoFilter === 'all' || c.ejecutivoNombre === selectedEjecutivoFilter;

      const matchesRisk = selectedRiskFilter === 'all' || clientBranches.some(b => b.riskLevel === selectedRiskFilter);

      const matchesRegion = selectedRegionFilter === 'all' || clientBranches.some(b => b.region === selectedRegionFilter);

      return matchesSearch && matchesType && matchesEjecutivo && matchesRisk && matchesRegion;
    });
  }, [visibleClientsForRole, branches, searchQuery, selectedTypeFilter, selectedRiskFilter, selectedRegionFilter, selectedEjecutivoFilter, userRole]);

  // Toggle client accordion
  const toggleClient = (clientId: string) => {
    setExpandedClients(prev => ({
      ...prev,
      [clientId]: !prev[clientId]
    }));
  };

  // Reassign client executive (For Gerente Comercial)
  const handleAssignClient = async (client: Client, newEjecutivoName: string, newEjecutivoId?: string) => {
    const updatedClient: Client = {
      ...client,
      ejecutivoNombre: newEjecutivoName,
      ejecutivoId: newEjecutivoId || client.ejecutivoId,
      updatedAt: Date.now()
    };

    await saveClient(updatedClient);
    setClients(prev => prev.map(c => c.id === client.id ? updatedClient : c));
    showToast(`Cliente ${client.razonSocial} asignado exitosamente a ${newEjecutivoName}`);
  };

  // Handle create client
  const handleCreateClient = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newClientForm.rut || !newClientForm.razonSocial) {
      alert("Ingrese RUT y Razón Social");
      return;
    }

    const clientId = 'cli_' + Date.now().toString(36);
    const branchId = 'br_' + Date.now().toString(36);

    const targetExec = executiveUsers.find(e => e.name === newClientForm.ejecutivoNombre);

    const client: Client = {
      id: clientId,
      rut: newClientForm.rut,
      razonSocial: newClientForm.razonSocial,
      nombreFantasia: newClientForm.nombreFantasia || newClientForm.razonSocial,
      giro: newClientForm.giro,
      tipo: newClientForm.tipo,
      representanteLegal: newClientForm.representanteLegal,
      contactoPrincipal: newClientForm.contactoPrincipal,
      cargoContacto: newClientForm.cargoContacto,
      email: newClientForm.email,
      telefono: newClientForm.telefono,
      ejecutivoId: targetExec?.id || 'usr_ejecutivo_rodrigo',
      ejecutivoNombre: newClientForm.ejecutivoNombre,
      supervisorNombre: newClientForm.supervisorNombre,
      sucursalesCount: 1,
      totalMontoCotizado: 0,
      totalMontoGanado: 0,
      riesgoGlobal: 'Medio',
      createdAt: Date.now(),
      updatedAt: Date.now()
    };

    const initialBranch: Branch = {
      id: branchId,
      clientId: clientId,
      clientRut: client.rut,
      clientRazonSocial: client.razonSocial,
      nombre: newClientForm.sucursalNombre || 'Casa Matriz',
      codigoSucursal: 'SUC-001',
      esMatriz: true,
      region: newClientForm.sucursalRegion,
      comuna: newClientForm.sucursalComuna,
      direccion: newClientForm.sucursalDireccion,
      encargadoLocal: newClientForm.contactoPrincipal,
      cargoEncargado: newClientForm.cargoContacto || 'Administrador Local',
      telefono: newClientForm.telefono,
      email: newClientForm.email,
      activo: true,
      scoreSnapshot: 5.5,
      riskLevel: 'Medio',
      totalBrechas: 0,
      brechasResueltas: 0,
      montoCotizadoTotal: 0,
      montoGanadoTotal: 0,
      createdAt: Date.now(),
      updatedAt: Date.now()
    };

    await saveClient(client);
    await saveBranch(initialBranch);
    setShowNewClientModal(false);
    await loadData();
    showToast(`Cliente ${client.razonSocial} y sucursal registrados y asignados a ${client.ejecutivoNombre}.`);
  };

  // Handle create branch for existing client
  const handleCreateBranch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedClientForBranch || !newBranchForm.nombre) {
      alert("Ingrese nombre de la sucursal");
      return;
    }

    const clientBranches = branches.filter(b => b.clientId === selectedClientForBranch.id);
    const branchId = 'br_' + Date.now().toString(36);
    const nextNum = clientBranches.length + 1;
    const branchCode = newBranchForm.codigoSucursal || `SUC-00${nextNum}`;

    const newBranch: Branch = {
      id: branchId,
      clientId: selectedClientForBranch.id,
      clientRut: selectedClientForBranch.rut,
      clientRazonSocial: selectedClientForBranch.razonSocial,
      nombre: newBranchForm.nombre,
      codigoSucursal: branchCode,
      esMatriz: newBranchForm.esMatriz,
      region: newBranchForm.region,
      comuna: newBranchForm.comuna,
      direccion: newBranchForm.direccion,
      encargadoLocal: newBranchForm.encargadoLocal,
      cargoEncargado: newBranchForm.cargoEncargado,
      telefono: newBranchForm.telefono,
      email: newBranchForm.email,
      activo: true,
      scoreSnapshot: 6.0,
      riskLevel: 'Medio',
      totalBrechas: 0,
      brechasResueltas: 0,
      montoCotizadoTotal: 0,
      montoGanadoTotal: 0,
      createdAt: Date.now(),
      updatedAt: Date.now()
    };

    await saveBranch(newBranch);
    
    // Update client branches count
    const updatedClient: Client = {
      ...selectedClientForBranch,
      sucursalesCount: clientBranches.length + 1,
      tipo: 'multisucursal'
    };
    await saveClient(updatedClient);

    setShowNewBranchModal(false);
    setSelectedClientForBranch(null);
    await loadData();
    showToast(`Sucursal ${newBranch.nombre} añadida con éxito.`);
  };

  // Chart: Risk breakdown data for visible branches
  const riskPieData = [
    { name: 'Riesgo Alto', value: metrics.highRiskBranches, color: '#ef4444' },
    { name: 'Riesgo Medio', value: metrics.medRiskBranches, color: '#f59e0b' },
    { name: 'Riesgo Bajo', value: metrics.lowRiskBranches, color: '#10b981' }
  ].filter(d => d.value > 0);

  // Chart: Top clients by commercial pipeline
  const clientPipelineData = visibleClientsForRole
    .map(c => {
      const cBranches = branches.filter(b => b.clientId === c.id);
      const cotizado = cBranches.reduce((acc, b) => acc + (b.montoCotizadoTotal || 0), 0);
      const ganado = cBranches.reduce((acc, b) => acc + (b.montoGanadoTotal || 0), 0);
      return {
        name: c.nombreFantasia || c.razonSocial.slice(0, 18),
        cotizado: cotizado / 1000000,
        ganado: ganado / 1000000,
        sucursales: cBranches.length
      };
    })
    .sort((a, b) => b.cotizado - a.cotizado)
    .slice(0, 5);

  return (
    <div className="space-y-8 animate-fade-in pb-16">
      
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-slate-900 text-white dark:bg-white dark:text-slate-900 px-5 py-3 rounded-2xl shadow-2xl flex items-center gap-3 border border-slate-700 animate-slide-up text-xs font-bold">
          <span>✅</span>
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Top Header & Role Switcher */}
      <div className="bg-[#ffffff] rounded-[12px] border border-[#dde0e6] p-6 md:p-8 shadow-xs">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="text-xs font-semibold text-[#074ce0] uppercase tracking-wider font-mono">
                Estructura Multi-Sucursal (RUT)
              </span>
              <span aria-hidden="true" className="text-[#dde0e6]">·</span>
              <span className="text-xs text-[#454c58]">Ley 21.659 & DS 209</span>
            </div>
            <h1 className="font-display text-2xl md:text-3xl font-bold text-[#16191f] tracking-tight">
              Cartera de Clientes y Gestión Comercial Zonal
            </h1>
            <p className="text-sm text-[#454c58] mt-1 max-w-2xl leading-relaxed">
              {userRole === 'ejecutivo_comercial' ? (
                <span>
                  Visualizando <strong>exclusivamente la cartera de clientes asignada</strong> a su perfil comercial, con trazabilidad de cotizaciones, auditorías DS 209 y mitigaciones.
                </span>
              ) : userRole === 'gerente_comercial' ? (
                <span>
                  Control global de cartera corporativa, <strong>asignación de cuentas a ejecutivos</strong> y monitoreo comparativo de criticidad de clientes bajo la Ley 21.659.
                </span>
              ) : (
                <span>
                  Monitoreo técnico y semaforización de riesgo normativo en red de sucursales con visación técnica oficial.
                </span>
              )}
            </p>
          </div>

          {/* Role Switcher */}
          <div className="flex items-center gap-2 bg-[#f3f4f6] p-1.5 rounded-[10px] border border-[#dde0e6] self-start lg:self-auto">
            <span className="text-xs font-semibold text-[#454c58] px-2 font-mono uppercase text-[11px]">
              Perfil:
            </span>
            <div className="flex bg-[#ffffff] p-0.5 rounded-[8px] border border-[#dde0e6]">
              <button
                onClick={() => onRoleChange?.('gerente_comercial')}
                className={`px-3 py-1.5 rounded-[6px] text-xs font-semibold transition-all flex items-center gap-1.5 ${
                  userRole === 'gerente_comercial'
                    ? 'bg-[#074ce0] text-white shadow-xs'
                    : 'text-[#454c58] hover:text-[#16191f]'
                }`}
              >
                <span>👔</span> Gerente
              </button>
              <button
                onClick={() => onRoleChange?.('supervisor')}
                className={`px-3 py-1.5 rounded-[6px] text-xs font-semibold transition-all flex items-center gap-1.5 ${
                  userRole === 'supervisor'
                    ? 'bg-[#074ce0] text-white shadow-xs'
                    : 'text-[#454c58] hover:text-[#16191f]'
                }`}
              >
                <span>🛡️</span> Supervisor
              </button>
              <button
                onClick={() => onRoleChange?.('ejecutivo_comercial')}
                className={`px-3 py-1.5 rounded-[6px] text-xs font-semibold transition-all flex items-center gap-1.5 ${
                  userRole === 'ejecutivo_comercial'
                    ? 'bg-[#074ce0] text-white shadow-xs'
                    : 'text-[#454c58] hover:text-[#16191f]'
                }`}
              >
                <span>💼</span> Ejecutivo
              </button>
            </div>
          </div>
        </div>

        {/* View Tabs & Action button bar */}
        <div className="mt-6 pt-6 border-t border-[#dde0e6] flex flex-wrap items-center justify-between gap-4">
          
          {/* Main Navigation Tabs */}
          <div className="flex items-center gap-1 bg-[#f3f4f6] p-1 rounded-[10px] border border-[#dde0e6]">
            <button
              onClick={() => setActiveTab('commercial')}
              className={`px-3.5 py-1.5 rounded-[8px] text-xs font-semibold transition flex items-center gap-2 ${
                activeTab === 'commercial'
                  ? 'bg-[#ffffff] text-[#074ce0] shadow-xs'
                  : 'text-[#454c58] hover:text-[#16191f]'
              }`}
            >
              <span>🏢</span> Cartera & Gestión ({visibleClientsForRole.length})
            </button>

            <button
              onClick={() => setActiveTab('criticality_risk')}
              className={`px-3.5 py-1.5 rounded-[8px] text-xs font-semibold transition flex items-center gap-2 ${
                activeTab === 'criticality_risk'
                  ? 'bg-[#ffffff] text-[#074ce0] shadow-xs'
                  : 'text-[#454c58] hover:text-[#16191f]'
              }`}
            >
              <span>🛡️</span> Matriz de Criticidad & Riesgos DS 209
            </button>
          </div>

          <div className="flex items-center gap-3">
            {/* Gerente Assignment Button */}
            {userRole === 'gerente_comercial' && (
              <button
                onClick={() => setShowAssignmentModal(true)}
                className="dp-btn-secondary text-xs"
              >
                <span>⚡</span> Asignar Cartera a Ejecutivos
              </button>
            )}

            <button
              onClick={() => setShowNewClientModal(true)}
              className="dp-btn-primary text-xs"
            >
              <span>+</span> Registrar Nuevo Cliente (RUT)
            </button>
          </div>
        </div>
      </div>

      {/* Role specific Banner / Scoping Indicator */}
      {userRole === 'ejecutivo_comercial' && (
        <div className="bg-[#f3f4f6] border border-[#dde0e6] rounded-[12px] p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="text-2xl">💼</span>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-display font-bold text-[#16191f] text-sm">
                  Cartera Asignada: <span className="text-[#074ce0]">{currentExecutiveName || simulatedExecutiveName}</span>
                </h3>
                <span className="text-[10px] font-mono font-semibold uppercase text-[#074ce0]">
                  · Acceso Restringido
                </span>
              </div>
              <p className="text-xs text-[#454c58] mt-0.5">
                Usted solo tiene visibilidad sobre las cuentas y sucursales asignadas formalmente a su cargo por la Gerencia Comercial.
              </p>
            </div>
          </div>

          {/* Quick simulation switcher for executive profile */}
          <div className="flex items-center gap-2 bg-[#ffffff] px-3 py-1.5 rounded-[8px] border border-[#dde0e6]">
            <span className="text-[11px] font-semibold text-[#454c58]">Simular Ejecutivo:</span>
            <select
              value={simulatedExecutiveName}
              onChange={e => setSimulatedExecutiveName(e.target.value)}
              className="bg-transparent border-0 text-xs font-semibold text-[#074ce0] outline-none cursor-pointer"
            >
              {executiveUsers.map(ex => (
                <option key={ex.id} value={ex.name}>{ex.name}</option>
              ))}
            </select>
          </div>
        </div>
      )}

      {userRole === 'gerente_comercial' && (
        <div className="bg-[#f3f4f6] border border-[#dde0e6] rounded-[12px] p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="text-2xl">👔</span>
            <div>
              <h3 className="font-display font-bold text-[#16191f] text-sm">Consola Gerencial & Asignación de Cartera</h3>
              <p className="text-xs text-[#454c58]">
                Visualización nacional completa. Puede reasignar cuentas a ejecutivos en cualquier momento o rebalancear la cartera.
              </p>
            </div>
          </div>
          <button
            onClick={() => setShowAssignmentModal(true)}
            className="dp-btn-secondary text-xs py-1.5 px-3 self-start md:self-auto"
          >
            <span>⚡</span> Gestionar Asignaciones ({executiveUsers.length} Ejecutivos)
          </button>
        </div>
      )}

      {/* KPI Cards Strip - Role Scoped */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        
        {/* Card 1: Clientes y Sucursales */}
        <div className="bg-[#ffffff] rounded-[12px] border border-[#dde0e6] p-5 shadow-xs">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-[#454c58] uppercase tracking-wider font-mono">
              {userRole === 'ejecutivo_comercial' ? 'Mis Clientes' : 'Cartera Corporativa'}
            </span>
            <span className="text-base text-[#454c58]">🏢</span>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="font-display text-3xl font-bold text-[#16191f] tracking-tight">{metrics.totalClients}</span>
            <span className="text-xs text-[#454c58]">RUTs</span>
          </div>
          <div className="mt-3 flex items-center gap-2 text-xs text-[#454c58]">
            <span className="font-medium text-[#16191f]">{metrics.multiClients} Multisucursal</span>
            <span aria-hidden="true">·</span>
            <span>{metrics.singleClients} Única</span>
          </div>
        </div>

        {/* Card 2: Sucursales y Nivel de Riesgo */}
        <div className="bg-[#ffffff] rounded-[12px] border border-[#dde0e6] p-5 shadow-xs">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-[#454c58] uppercase tracking-wider font-mono">
              {userRole === 'ejecutivo_comercial' ? 'Mis Sucursales' : 'Total Sucursales'}
            </span>
            <span className="text-base text-[#454c58]">📍</span>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="font-display text-3xl font-bold text-[#16191f] tracking-tight">{metrics.totalBranches}</span>
            <span className="text-xs text-[#454c58]">locales</span>
          </div>
          <div className="mt-3 flex items-center gap-2 text-xs text-[#454c58]">
            <span className="flex items-center gap-1 font-semibold text-red-600">
              <span className="w-1.5 h-1.5 rounded-full bg-red-600"></span> {metrics.highRiskBranches} Críticas
            </span>
            <span aria-hidden="true">·</span>
            <span className="flex items-center gap-1 font-semibold text-amber-600">
              <span className="w-1.5 h-1.5 rounded-full bg-amber-600"></span> {metrics.medRiskBranches} Medias
            </span>
            <span aria-hidden="true">·</span>
            <span className="flex items-center gap-1 font-semibold text-emerald-600">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-600"></span> {metrics.lowRiskBranches} Bajas
            </span>
          </div>
        </div>

        {/* Card 3: Oportunidades Ganadas */}
        <div className="bg-[#ffffff] rounded-[12px] border border-[#dde0e6] p-5 shadow-xs">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-[#454c58] uppercase tracking-wider font-mono">Ventas Adjudicadas</span>
            <span className="text-base text-emerald-600">✓</span>
          </div>
          <div className="font-display text-2xl font-bold text-emerald-700 truncate tracking-tight">
            {formatCLP(metrics.totalGanado)}
          </div>
          <div className="mt-3 flex items-center justify-between text-xs text-[#454c58]">
            <span>Tasa de Conversión:</span>
            <span className="font-semibold text-emerald-700">
              {metrics.conversionRate.toFixed(1)}% adjudicado
            </span>
          </div>
        </div>

        {/* Card 4: Pipeline Cotizado */}
        <div className="bg-[#ffffff] rounded-[12px] border border-[#dde0e6] p-5 shadow-xs">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-[#454c58] uppercase tracking-wider font-mono">Pipeline Cotizado</span>
            <span className="text-base text-[#074ce0]">📊</span>
          </div>
          <div className="font-display text-2xl font-bold text-[#074ce0] truncate tracking-tight">
            {formatCLP(metrics.totalCotizado)}
          </div>
          <div className="mt-3 flex items-center justify-between text-xs text-[#454c58]">
            <span>Perdidas: <span className="text-red-600 font-semibold">{formatCLP(metrics.totalPerdido)}</span></span>
            {metrics.pendingReviewAudits > 0 && (
              <span className="font-semibold text-amber-700">
                {metrics.pendingReviewAudits} x Visar
              </span>
            )}
          </div>
        </div>

      </div>

      {/* TAB CONTENT 1: COMMERCIAL PIPELINE & CLIENT LIST */}
      {activeTab === 'commercial' && (
        <div className="space-y-8 animate-fade-in">
          
          {/* Visual Analytics Row */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Chart 1: Pipeline por Cliente */}
            <div className="lg:col-span-2 bg-[#ffffff] rounded-[12px] border border-[#dde0e6] p-6 shadow-xs">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="font-display font-bold text-[#16191f] text-base">Pipeline & Ventas por Cliente ($ Millones CLP)</h3>
                  <p className="text-xs text-[#454c58]">Monto cotizado en mitigaciones vs venta adjudicada.</p>
                </div>
                <span className="text-xs px-2.5 py-1 bg-[#f3f4f6] text-[#454c58] font-mono font-semibold rounded-[6px]">Top Cuentas</span>
              </div>

              <div className="h-64 w-full">
                {clientPipelineData.length === 0 ? (
                  <div className="h-full flex items-center justify-center text-xs text-[#454c58]">
                    No hay cuentas asignadas con cotizaciones registradas.
                  </div>
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={clientPipelineData} margin={{ top: 10, right: 10, left: 0, bottom: 20 }}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} opacity={0.15} />
                      <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#454c58' }} interval={0} angle={-15} textAnchor="end" />
                      <YAxis tick={{ fontSize: 11, fill: '#454c58' }} unit="M" />
                      <Tooltip 
                        formatter={(val: number) => [`$${val.toFixed(1)} Millones CLP`, '']}
                        contentStyle={{ borderRadius: '8px', fontSize: '12px', border: '1px solid #dde0e6', boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}
                      />
                      <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '10px' }} />
                      <Bar dataKey="cotizado" name="Monto Cotizado ($M)" fill="#074ce0" radius={[4, 4, 0, 0]} />
                      <Bar dataKey="ganado" name="Venta Ganada ($M)" fill="#10b981" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                )}
              </div>
            </div>

            {/* Chart 2: Semaforización de Sucursales */}
            <div className="bg-[#ffffff] rounded-[12px] border border-[#dde0e6] p-6 shadow-xs flex flex-col justify-between">
              <div>
                <h3 className="font-display font-bold text-[#16191f] text-base mb-1">Distribución de Riesgo</h3>
                <p className="text-xs text-[#454c58] mb-4">Semaforización según vulnerabilidades DS 209.</p>

                <div className="h-44 w-full relative flex items-center justify-center">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={riskPieData}
                        cx="50%"
                        cy="50%"
                        innerRadius={50}
                        outerRadius={75}
                        paddingAngle={5}
                        dataKey="value"
                      >
                        {riskPieData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip formatter={(val: number) => [`${val} Sucursales`, '']} />
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="absolute text-center pointer-events-none">
                    <span className="font-display text-2xl font-bold text-[#16191f]">{metrics.totalBranches}</span>
                    <span className="block text-[10px] text-[#454c58] font-mono uppercase">Sucursales</span>
                  </div>
                </div>
              </div>

              <div className="space-y-2 mt-2 pt-3 border-t border-[#dde0e6]">
                <div className="flex items-center justify-between text-xs">
                  <span className="flex items-center gap-1.5 font-semibold text-red-600">
                    <span className="w-2 h-2 rounded-full bg-red-600"></span> Riesgo Alto ({metrics.highRiskBranches})
                  </span>
                  <span className="text-[#454c58]">{((metrics.highRiskBranches / (metrics.totalBranches || 1)) * 100).toFixed(0)}%</span>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="flex items-center gap-1.5 font-semibold text-amber-600">
                    <span className="w-2 h-2 rounded-full bg-amber-600"></span> Riesgo Medio ({metrics.medRiskBranches})
                  </span>
                  <span className="text-[#454c58]">{((metrics.medRiskBranches / (metrics.totalBranches || 1)) * 100).toFixed(0)}%</span>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="flex items-center gap-1.5 font-semibold text-emerald-600">
                    <span className="w-2 h-2 rounded-full bg-emerald-600"></span> Riesgo Bajo ({metrics.lowRiskBranches})
                  </span>
                  <span className="text-[#454c58]">{((metrics.lowRiskBranches / (metrics.totalBranches || 1)) * 100).toFixed(0)}%</span>
                </div>
              </div>
            </div>
          </div>

          {/* Search and Filters Bar */}
          <div className="bg-[#ffffff] rounded-[12px] border border-[#dde0e6] p-5 shadow-xs space-y-4">
            <div className="flex flex-col md:flex-row items-center gap-4">
              
              <div className="relative flex-1 w-full">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#454c58] text-xs">🔍</span>
                <input
                  type="text"
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  placeholder="Buscar por RUT, Razón Social, Nombre de Fantasía o Sucursal..."
                  className="dp-input w-full pl-9 pr-8 py-2 text-xs"
                />
                {searchQuery && (
                  <button 
                    onClick={() => setSearchQuery('')} 
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-[#454c58] hover:text-[#16191f] p-1"
                  >
                    ✕
                  </button>
                )}
              </div>

              <div className="flex items-center gap-1 bg-[#f3f4f6] p-0.5 rounded-[8px] border border-[#dde0e6] w-full md:w-auto">
                <button
                  onClick={() => setSelectedTypeFilter('all')}
                  className={`px-3 py-1.5 rounded-[6px] text-xs font-semibold transition ${selectedTypeFilter === 'all' ? 'bg-[#ffffff] text-[#074ce0] shadow-xs' : 'text-[#454c58] hover:text-[#16191f]'}`}
                >
                  Todos ({visibleClientsForRole.length})
                </button>
                <button
                  onClick={() => setSelectedTypeFilter('multisucursal')}
                  className={`px-3 py-1.5 rounded-[6px] text-xs font-semibold transition flex items-center gap-1 ${selectedTypeFilter === 'multisucursal' ? 'bg-[#ffffff] text-[#074ce0] shadow-xs' : 'text-[#454c58] hover:text-[#16191f]'}`}
                >
                  <span>🏢</span> Multisucursal
                </button>
                <button
                  onClick={() => setSelectedTypeFilter('unica')}
                  className={`px-3 py-1.5 rounded-[6px] text-xs font-semibold transition flex items-center gap-1 ${selectedTypeFilter === 'unica' ? 'bg-[#ffffff] text-[#074ce0] shadow-xs' : 'text-[#454c58] hover:text-[#16191f]'}`}
                >
                  <span>🏬</span> Sucursal Única
                </button>
              </div>
            </div>

            {/* Dropdown filters */}
            <div className="flex flex-wrap items-center gap-3 pt-3 border-t border-[#dde0e6] text-xs">
              <div className="flex items-center gap-1.5 text-[#454c58] font-mono font-semibold uppercase text-[11px]">
                <span>Filtros:</span>
              </div>

              <select
                value={selectedRiskFilter}
                onChange={e => setSelectedRiskFilter(e.target.value as any)}
                className="px-3 py-1.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-xs font-semibold outline-none"
              >
                <option value="all">🛡️ Todos los Niveles de Riesgo</option>
                <option value="Alto">🔴 Riesgo Alto</option>
                <option value="Medio">🟡 Riesgo Medio</option>
                <option value="Bajo">🟢 Riesgo Bajo</option>
              </select>

              <select
                value={selectedRegionFilter}
                onChange={e => setSelectedRegionFilter(e.target.value)}
                className="px-3 py-1.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-xs font-semibold outline-none"
              >
                <option value="all">📍 Todas las Regiones</option>
                {uniqueRegions.map(reg => (
                  <option key={reg} value={reg}>{reg}</option>
                ))}
              </select>

              {userRole !== 'ejecutivo_comercial' && (
                <select
                  value={selectedEjecutivoFilter}
                  onChange={e => setSelectedEjecutivoFilter(e.target.value)}
                  className="px-3 py-1.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-xs font-semibold outline-none"
                >
                  <option value="all">💼 Todos los Ejecutivos</option>
                  {uniqueEjecutivos.map(ej => (
                    <option key={ej} value={ej}>{ej}</option>
                  ))}
                </select>
              )}
            </div>
          </div>

          {/* Client Accordion List */}
          <div className="space-y-4">
            <div className="flex items-center justify-between px-2">
              <h2 className="text-lg font-extrabold text-slate-800 dark:text-white flex items-center gap-2">
                <span>🗂️</span> 
                {userRole === 'ejecutivo_comercial' 
                  ? `Mi Cartera Asignada (${filteredClients.length} Clientes)` 
                  : `Clientes Agrupados por RUT y Red de Sucursales (${filteredClients.length})`}
              </h2>
              <span className="text-xs text-slate-400">Haga clic en cada cliente para desplegar sus sucursales</span>
            </div>

            {filteredClients.length === 0 ? (
              <div className="bg-white dark:bg-[#202124] rounded-3xl border border-slate-200 dark:border-[#3c4043] p-12 text-center">
                <span className="text-4xl block mb-3">🔍</span>
                <h3 className="text-lg font-bold text-slate-800 dark:text-white">
                  {userRole === 'ejecutivo_comercial' 
                    ? `No hay clientes asignados actualmente a ${currentExecutiveName || simulatedExecutiveName}`
                    : 'No se encontraron clientes coincidentes con la búsqueda'}
                </h3>
                <p className="text-xs text-slate-500 mt-1 max-w-md mx-auto">
                  {userRole === 'ejecutivo_comercial'
                    ? 'El Gerente Comercial puede asignarle cuentas desde su consola o puede registrar un nuevo cliente.'
                    : 'Pruebe ajustando los filtros de búsqueda o registre un nuevo cliente.'}
                </p>
              </div>
            ) : (
              filteredClients.map(client => {
                const clientBranches = branches.filter(b => b.clientId === client.id);
                const isExpanded = !!expandedClients[client.id];
                const clientCotizado = clientBranches.reduce((acc, b) => acc + (b.montoCotizadoTotal || 0), 0);
                const clientGanado = clientBranches.reduce((acc, b) => acc + (b.montoGanadoTotal || 0), 0);

                const hasHigh = clientBranches.some(b => b.riskLevel === 'Alto');
                const hasMed = clientBranches.some(b => b.riskLevel === 'Medio');
                const clientRisk = hasHigh ? 'Alto' : hasMed ? 'Medio' : 'Bajo';

                return (
                  <div 
                    key={client.id}
                    className="bg-white dark:bg-[#202124] rounded-3xl border border-slate-200 dark:border-[#3c4043] shadow-sm overflow-hidden transition-all"
                  >
                    {/* Client Header Bar */}
                    <div 
                      onClick={() => toggleClient(client.id)}
                      className="p-5 md:p-6 bg-slate-50/70 dark:bg-slate-800/30 hover:bg-slate-100/70 dark:hover:bg-slate-800/50 cursor-pointer border-b border-slate-100 dark:border-[#3c4043] flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                    >
                      <div className="flex items-start md:items-center gap-4">
                        <div className="w-12 h-12 rounded-2xl bg-brand-500/10 text-brand-600 dark:text-brand-400 border border-brand-200 dark:border-brand-800/40 flex items-center justify-center text-xl flex-shrink-0">
                          {client.tipo === 'multisucursal' ? '🏢' : '🏬'}
                        </div>

                        <div>
                          <div className="flex flex-wrap items-center gap-2 mb-1">
                            <span className="font-mono text-xs font-bold px-2.5 py-0.5 rounded-md bg-slate-200 dark:bg-slate-700 text-slate-800 dark:text-slate-200">
                              RUT: {client.rut}
                            </span>
                            <span className={`text-[10px] px-2 py-0.5 rounded-full font-black uppercase tracking-wider ${
                              client.tipo === 'multisucursal'
                                ? 'bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300 border border-purple-200 dark:border-purple-800'
                                : 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800'
                            }`}>
                              {client.tipo === 'multisucursal' ? `🏢 Multisucursal (${clientBranches.length} locales)` : '🏬 Sucursal Única'}
                            </span>
                            <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold uppercase ${
                              clientRisk === 'Alto' ? 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300' :
                              clientRisk === 'Medio' ? 'bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-300' :
                              'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300'
                            }`}>
                              Riesgo {clientRisk}
                            </span>
                          </div>

                          <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">
                            {client.razonSocial}
                            {client.nombreFantasia && client.nombreFantasia !== client.razonSocial && (
                              <span className="text-sm font-normal text-slate-500 dark:text-slate-400 ml-2">
                                ({client.nombreFantasia})
                              </span>
                            )}
                          </h3>
                          <div className="text-xs text-slate-500 dark:text-slate-400 flex flex-wrap items-center gap-2 mt-1">
                            <span>🏷️ {client.giro}</span>
                            <span>•</span>
                            <span>👤 {client.contactoPrincipal || 'Sin contacto'}</span>
                            <span>•</span>
                            
                            {/* Executive Assignment Dropdown (Editable by Gerente) */}
                            <div className="flex items-center gap-1.5" onClick={e => e.stopPropagation()}>
                              <span>💼 Ejecutivo:</span>
                              {userRole === 'gerente_comercial' ? (
                                <select
                                  value={client.ejecutivoNombre || ''}
                                  onChange={e => handleAssignClient(client, e.target.value)}
                                  className="px-2 py-0.5 bg-amber-50 dark:bg-slate-800 border border-amber-300 dark:border-amber-700 rounded-md font-bold text-amber-800 dark:text-amber-300 text-xs outline-none cursor-pointer hover:bg-amber-100"
                                  title="Reasignar ejecutivo de cuentas"
                                >
                                  {executiveUsers.map(ex => (
                                    <option key={ex.id} value={ex.name}>👉 {ex.name}</option>
                                  ))}
                                </select>
                              ) : (
                                <span className="font-bold text-slate-700 dark:text-slate-300">
                                  {client.ejecutivoNombre || 'Sin asignar'}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Financial & Branch stats */}
                      <div className="flex flex-wrap items-center gap-4 lg:gap-6 justify-between lg:justify-end">
                        <div className="text-left lg:text-right">
                          <div className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Ventas Ganadas</div>
                          <div className="text-sm md:text-base font-black text-emerald-600 dark:text-emerald-400">
                            {formatCLP(clientGanado)}
                          </div>
                        </div>

                        <div className="text-left lg:text-right">
                          <div className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Cotizado Total</div>
                          <div className="text-sm md:text-base font-bold text-slate-700 dark:text-slate-200">
                            {formatCLP(clientCotizado)}
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedClientForBranch(client);
                              setShowNewBranchModal(true);
                            }}
                            className="p-2 text-xs font-bold text-brand-600 dark:text-brand-400 bg-brand-50 dark:bg-brand-900/30 hover:bg-brand-100 rounded-xl border border-brand-200 dark:border-brand-800 transition"
                            title="Agregar Sucursal a este Cliente"
                          >
                            ➕ Sucursal
                          </button>

                          <div className="w-8 h-8 rounded-full bg-slate-200 dark:bg-slate-700 flex items-center justify-center text-slate-500 transition-transform duration-300">
                            <span className={`transform transition-transform ${isExpanded ? 'rotate-180' : ''}`}>▼</span>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Expanded Branch Cards */}
                    {isExpanded && (
                      <div className="p-5 md:p-6 bg-white dark:bg-[#202124] space-y-3 animate-fade-in">
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                            Detalle de Sucursales ({clientBranches.length})
                          </span>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                          {clientBranches.map(branch => {
                            const branchAudit = audits.find(a => a.id === branch.currentAuditId || (a.branchId === branch.id));

                            return (
                              <div
                                key={branch.id}
                                className="bg-slate-50 dark:bg-slate-900/60 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-4 hover:shadow-md transition flex flex-col justify-between"
                              >
                                <div>
                                  <div className="flex items-center justify-between gap-2 mb-2">
                                    <div className="flex items-center gap-1.5">
                                      {branch.esMatriz ? (
                                        <span className="px-2 py-0.5 bg-blue-100 dark:bg-blue-900/40 text-blue-800 dark:text-blue-300 text-[10px] font-black rounded-md uppercase">
                                          🏛️ Casa Matriz
                                        </span>
                                      ) : (
                                        <span className="px-2 py-0.5 bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300 text-[10px] font-bold rounded-md uppercase">
                                          {branch.codigoSucursal || 'Sucursal'}
                                        </span>
                                      )}
                                    </div>

                                    <span className={`text-[10px] px-2 py-0.5 rounded-full font-black uppercase ${
                                      branch.riskLevel === 'Alto' ? 'bg-red-100 text-red-700 border border-red-200' :
                                      branch.riskLevel === 'Medio' ? 'bg-amber-100 text-amber-700 border border-amber-200' :
                                      'bg-emerald-100 text-emerald-700 border border-emerald-200'
                                    }`}>
                                      Score {branch.scoreSnapshot ? branch.scoreSnapshot.toFixed(2) : '5.0'} • {branch.riskLevel || 'Medio'}
                                    </span>
                                  </div>

                                  <h4 className="font-extrabold text-sm text-slate-900 dark:text-white line-clamp-1 mb-1">
                                    {branch.nombre}
                                  </h4>
                                  <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1 mb-3">
                                    <span>📍</span> {branch.direccion}, {branch.comuna}
                                  </p>

                                  <div className="space-y-1.5 text-xs text-slate-600 dark:text-slate-300 pt-2 border-t border-slate-200/60 dark:border-slate-800">
                                    <div className="flex justify-between">
                                      <span className="text-slate-400">Encargado Local:</span>
                                      <span className="font-semibold truncate max-w-[150px]">{branch.encargadoLocal || 'No asignado'}</span>
                                    </div>
                                    <div className="flex justify-between">
                                      <span className="text-slate-400">Brechas Detectadas:</span>
                                      <span className="font-bold text-red-500">{branch.totalBrechas || 0} brechas ({branch.brechasResueltas || 0} resueltas)</span>
                                    </div>
                                    <div className="flex justify-between">
                                      <span className="text-slate-400">Venta Ganada:</span>
                                      <span className="font-black text-emerald-600 dark:text-emerald-400">{formatCLP(branch.montoGanadoTotal || 0)}</span>
                                    </div>
                                    <div className="flex justify-between">
                                      <span className="text-slate-400">Monto Cotizado:</span>
                                      <span className="font-bold text-slate-700 dark:text-slate-300">{formatCLP(branch.montoCotizadoTotal || 0)}</span>
                                    </div>
                                  </div>
                                </div>

                                <div className="mt-4 pt-3 border-t border-slate-200/60 dark:border-slate-800 flex items-center gap-2">
                                  <button
                                    onClick={() => {
                                      if (branchAudit) {
                                        onOpenAudit(branchAudit.id, branch, client);
                                      } else {
                                        onStartNewForBranch(branch, client);
                                      }
                                    }}
                                    className="flex-1 py-2 px-3 bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold rounded-xl shadow-sm transition flex items-center justify-center gap-1"
                                  >
                                    <span>🛡️</span> {branchAudit ? 'Ver / Editar Estudio' : 'Evaluar Sucursal'}
                                  </button>

                                  <button
                                    onClick={() => setSelectedBranchDetail({ branch, client })}
                                    className="p-2 text-xs font-bold text-slate-600 dark:text-slate-300 bg-white dark:bg-slate-800 hover:bg-slate-100 rounded-xl border border-slate-200 dark:border-slate-700 transition"
                                    title="Ficha Técnica 360°"
                                  >
                                    👁️
                                  </button>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>

        </div>
      )}

      {/* TAB CONTENT 2: CRITICALITY MATRIX & RISK COMPARATOR */}
      {activeTab === 'criticality_risk' && (
        <CriticalityRiskMatrix
          clients={visibleClientsForRole}
          branches={visibleBranchesForRole}
          audits={audits}
          userRole={userRole}
          onOpenAudit={onOpenAudit}
        />
      )}

      {/* MODAL: EXECUTIVE ASSIGNMENT CONSOLE (FOR GERENTE) */}
      <ExecutiveAssignmentModal
        isOpen={showAssignmentModal}
        onClose={() => setShowAssignmentModal(false)}
        clients={clients}
        branches={branches}
        executives={executiveUsers}
        onAssignClient={handleAssignClient}
      />

      {/* MODAL: REGISTRAR NUEVO CLIENTE */}
      {showNewClientModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
          <div className="bg-white dark:bg-[#202124] rounded-3xl border border-slate-200 dark:border-[#3c4043] max-w-2xl w-full p-6 md:p-8 shadow-2xl overflow-y-auto max-h-[90vh] custom-scrollbar">
            <div className="flex items-center justify-between mb-6 pb-4 border-b border-slate-100 dark:border-[#3c4043]">
              <div className="flex items-center gap-3">
                <span className="p-2 bg-brand-50 text-brand-600 rounded-2xl text-xl">🏢</span>
                <div>
                  <h3 className="text-xl font-bold text-slate-900 dark:text-white">Registrar Nuevo Cliente Corporativo</h3>
                  <p className="text-xs text-slate-500">Estructura por RUT y Sucursal Principal</p>
                </div>
              </div>
              <button 
                onClick={() => setShowNewClientModal(false)}
                className="p-2 text-slate-400 hover:text-slate-600 rounded-full"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateClient} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold uppercase text-slate-500 block mb-1">RUT Empresa *</label>
                  <input
                    required
                    value={newClientForm.rut}
                    onChange={e => setNewClientForm(p => ({ ...p, rut: e.target.value }))}
                    placeholder="Ej: 76.543.210-K"
                    className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-bold outline-none focus:border-brand-500"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold uppercase text-slate-500 block mb-1">Tipo de Cliente *</label>
                  <select
                    value={newClientForm.tipo}
                    onChange={e => setNewClientForm(p => ({ ...p, tipo: e.target.value as any }))}
                    className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-bold outline-none"
                  >
                    <option value="multisucursal">🏢 Multisucursal (Varias sedes/locales)</option>
                    <option value="unica">🏬 Sucursal Única (Casa Matriz única)</option>
                  </select>
                </div>

                <div className="sm:col-span-2">
                  <label className="text-xs font-bold uppercase text-slate-500 block mb-1">Razón Social *</label>
                  <input
                    required
                    value={newClientForm.razonSocial}
                    onChange={e => setNewClientForm(p => ({ ...p, razonSocial: e.target.value }))}
                    placeholder="Ej: Inversiones y Servicios Globales S.A."
                    className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-sm outline-none focus:border-brand-500"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold uppercase text-slate-500 block mb-1">Nombre de Fantasía</label>
                  <input
                    value={newClientForm.nombreFantasia}
                    onChange={e => setNewClientForm(p => ({ ...p, nombreFantasia: e.target.value }))}
                    placeholder="Ej: Global Mart"
                    className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-sm outline-none"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold uppercase text-slate-500 block mb-1">Giro Comercial</label>
                  <input
                    value={newClientForm.giro}
                    onChange={e => setNewClientForm(p => ({ ...p, giro: e.target.value }))}
                    placeholder="Ej: Retail, Logística, Salud..."
                    className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-sm outline-none"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold uppercase text-slate-500 block mb-1">Contacto Principal</label>
                  <input
                    value={newClientForm.contactoPrincipal}
                    onChange={e => setNewClientForm(p => ({ ...p, contactoPrincipal: e.target.value }))}
                    placeholder="Nombre y apellido"
                    className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-sm outline-none"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold uppercase text-slate-500 block mb-1">Email Corporativo</label>
                  <input
                    type="email"
                    value={newClientForm.email}
                    onChange={e => setNewClientForm(p => ({ ...p, email: e.target.value }))}
                    placeholder="seguridad@empresa.cl"
                    className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-sm outline-none"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold uppercase text-slate-500 block mb-1">Ejecutivo Asignado *</label>
                  <select
                    value={newClientForm.ejecutivoNombre}
                    onChange={e => setNewClientForm(p => ({ ...p, ejecutivoNombre: e.target.value }))}
                    className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-bold outline-none"
                  >
                    {executiveUsers.map(ex => (
                      <option key={ex.id} value={ex.name}>👉 {ex.name}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-xs font-bold uppercase text-slate-500 block mb-1">Supervisor Zonal</label>
                  <input
                    value={newClientForm.supervisorNombre}
                    onChange={e => setNewClientForm(p => ({ ...p, supervisorNombre: e.target.value }))}
                    className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-sm outline-none"
                  />
                </div>
              </div>

              {/* Initial Branch Box */}
              <div className="mt-6 p-4 bg-slate-50 dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-3">
                <h4 className="text-xs font-extrabold uppercase text-slate-700 dark:text-slate-300 tracking-wider">
                  📍 Datos de la Sucursal Principal / Casa Matriz
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-[11px] font-bold text-slate-500 block">Nombre de la Sucursal</label>
                    <input
                      value={newClientForm.sucursalNombre}
                      onChange={e => setNewClientForm(p => ({ ...p, sucursalNombre: e.target.value }))}
                      placeholder="Ej: Sucursal Central Providencia"
                      className="w-full px-3 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-xs outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-bold text-slate-500 block">Comuna</label>
                    <input
                      value={newClientForm.sucursalComuna}
                      onChange={e => setNewClientForm(p => ({ ...p, sucursalComuna: e.target.value }))}
                      placeholder="Ej: Las Condes, Santiago, etc."
                      className="w-full px-3 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-xs outline-none"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="text-[11px] font-bold text-slate-500 block">Dirección</label>
                    <input
                      value={newClientForm.sucursalDireccion}
                      onChange={e => setNewClientForm(p => ({ ...p, sucursalDireccion: e.target.value }))}
                      placeholder="Ej: Av. Apoquindo 4500"
                      className="w-full px-3 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-xs outline-none"
                    />
                  </div>
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-slate-100 dark:border-[#3c4043]">
                <button
                  type="button"
                  onClick={() => setShowNewClientModal(false)}
                  className="px-5 py-2.5 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl transition"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold rounded-xl shadow-lg transition"
                >
                  Guardar Cliente y Asignar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: AGREGAR SUCURSAL A CLIENTE EXISTENTE */}
      {showNewBranchModal && selectedClientForBranch && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
          <div className="bg-white dark:bg-[#202124] rounded-3xl border border-slate-200 dark:border-[#3c4043] max-w-xl w-full p-6 md:p-8 shadow-2xl">
            <div className="flex items-center justify-between mb-6 pb-4 border-b border-slate-100 dark:border-[#3c4043]">
              <div>
                <span className="text-xs font-bold text-brand-600 uppercase">Agregar Sucursal a:</span>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">{selectedClientForBranch.razonSocial}</h3>
                <p className="text-xs text-slate-400 font-mono">RUT: {selectedClientForBranch.rut}</p>
              </div>
              <button 
                onClick={() => { setShowNewBranchModal(false); setSelectedClientForBranch(null); }}
                className="p-2 text-slate-400 hover:text-slate-600 rounded-full"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateBranch} className="space-y-4">
              <div>
                <label className="text-xs font-bold uppercase text-slate-500 block mb-1">Nombre de la Sucursal *</label>
                <input
                  required
                  value={newBranchForm.nombre}
                  onChange={e => setNewBranchForm(p => ({ ...p, nombre: e.target.value }))}
                  placeholder="Ej: Sucursal Mall Plaza Vespucio (Local 240)"
                  className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-sm outline-none focus:border-brand-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold uppercase text-slate-500 block mb-1">Código Sucursal</label>
                  <input
                    value={newBranchForm.codigoSucursal}
                    onChange={e => setNewBranchForm(p => ({ ...p, codigoSucursal: e.target.value }))}
                    placeholder="Ej: SUC-005-RM"
                    className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-sm outline-none"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold uppercase text-slate-500 block mb-1">Comuna *</label>
                  <input
                    required
                    value={newBranchForm.comuna}
                    onChange={e => setNewBranchForm(p => ({ ...p, comuna: e.target.value }))}
                    placeholder="Ej: La Florida"
                    className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-sm outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-bold uppercase text-slate-500 block mb-1">Dirección Exacta</label>
                <input
                  value={newBranchForm.direccion}
                  onChange={e => setNewBranchForm(p => ({ ...p, direccion: e.target.value }))}
                  placeholder="Calle, número, local"
                  className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-sm outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold uppercase text-slate-500 block mb-1">Encargado Local</label>
                  <input
                    value={newBranchForm.encargadoLocal}
                    onChange={e => setNewBranchForm(p => ({ ...p, encargadoLocal: e.target.value }))}
                    placeholder="Nombre y apellido"
                    className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-sm outline-none"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold uppercase text-slate-500 block mb-1">Teléfono</label>
                  <input
                    value={newBranchForm.telefono}
                    onChange={e => setNewBranchForm(p => ({ ...p, telefono: e.target.value }))}
                    placeholder="+56 9 ..."
                    className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-sm outline-none"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-slate-100 dark:border-[#3c4043]">
                <button
                  type="button"
                  onClick={() => { setShowNewBranchModal(false); setSelectedClientForBranch(null); }}
                  className="px-5 py-2.5 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl transition"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold rounded-xl shadow-lg transition"
                >
                  Añadir Sucursal
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: FICHA TÉCNICA 360° SUCURSAL */}
      {selectedBranchDetail && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
          <div className="bg-white dark:bg-[#202124] rounded-3xl border border-slate-200 dark:border-[#3c4043] max-w-2xl w-full p-6 md:p-8 shadow-2xl overflow-y-auto max-h-[90vh] custom-scrollbar">
            <div className="flex items-center justify-between mb-6 pb-4 border-b border-slate-100 dark:border-[#3c4043]">
              <div>
                <span className="text-xs font-bold text-brand-600 uppercase">Ficha Técnica de Sucursal</span>
                <h3 className="text-xl font-bold text-slate-900 dark:text-white">{selectedBranchDetail.branch.nombre}</h3>
                <p className="text-xs text-slate-400">{selectedBranchDetail.client?.razonSocial} (RUT: {selectedBranchDetail.branch.clientRut})</p>
              </div>
              <button 
                onClick={() => setSelectedBranchDetail(null)}
                className="p-2 text-slate-400 hover:text-slate-600 rounded-full"
              >
                ✕
              </button>
            </div>

            <div className="space-y-6">
              <div className={`p-4 rounded-2xl border flex items-center justify-between ${
                selectedBranchDetail.branch.riskLevel === 'Alto' ? 'bg-red-50 dark:bg-red-900/20 border-red-200 text-red-800 dark:text-red-300' :
                selectedBranchDetail.branch.riskLevel === 'Medio' ? 'bg-amber-50 dark:bg-amber-900/20 border-amber-200 text-amber-800 dark:text-amber-300' :
                'bg-emerald-50 dark:bg-emerald-900/20 border-emerald-200 text-emerald-800 dark:text-emerald-300'
              }`}>
                <div>
                  <span className="text-xs font-bold uppercase block">Nivel de Vulnerabilidad DS 209</span>
                  <span className="text-2xl font-black">Riesgo {selectedBranchDetail.branch.riskLevel} ({selectedBranchDetail.branch.scoreSnapshot?.toFixed(2) || '5.0'})</span>
                </div>
                <div className="text-right">
                  <span className="text-xs font-semibold block">Brechas Registradas</span>
                  <span className="text-lg font-bold">{selectedBranchDetail.branch.totalBrechas || 0} brechas</span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 text-xs">
                <div className="p-3 bg-slate-50 dark:bg-slate-900 rounded-xl">
                  <span className="text-slate-400 block font-semibold">Ubicación y Comuna</span>
                  <span className="font-bold text-slate-800 dark:text-slate-200">{selectedBranchDetail.branch.direccion}, {selectedBranchDetail.branch.comuna}</span>
                </div>
                <div className="p-3 bg-slate-50 dark:bg-slate-900 rounded-xl">
                  <span className="text-slate-400 block font-semibold">Región</span>
                  <span className="font-bold text-slate-800 dark:text-slate-200">{selectedBranchDetail.branch.region}</span>
                </div>
                <div className="p-3 bg-slate-50 dark:bg-slate-900 rounded-xl">
                  <span className="text-slate-400 block font-semibold">Encargado Local</span>
                  <span className="font-bold text-slate-800 dark:text-slate-200">{selectedBranchDetail.branch.encargadoLocal || 'No informado'}</span>
                </div>
                <div className="p-3 bg-slate-50 dark:bg-slate-900 rounded-xl">
                  <span className="text-slate-400 block font-semibold">Teléfono / Contacto</span>
                  <span className="font-bold text-slate-800 dark:text-slate-200">{selectedBranchDetail.branch.telefono || 'Sin teléfono'}</span>
                </div>
                <div className="p-3 bg-slate-50 dark:bg-slate-900 rounded-xl">
                  <span className="text-slate-400 block font-semibold">Venta Ganada Adjudicada</span>
                  <span className="font-black text-emerald-600 dark:text-emerald-400">{formatCLP(selectedBranchDetail.branch.montoGanadoTotal || 0)}</span>
                </div>
                <div className="p-3 bg-slate-50 dark:bg-slate-900 rounded-xl">
                  <span className="text-slate-400 block font-semibold">Monto Cotizado Activo</span>
                  <span className="font-bold text-brand-600 dark:text-brand-400">{formatCLP(selectedBranchDetail.branch.montoCotizadoTotal || 0)}</span>
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-slate-100 dark:border-[#3c4043]">
                <button
                  onClick={() => setSelectedBranchDetail(null)}
                  className="px-5 py-2.5 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl"
                >
                  Cerrar
                </button>
                <button
                  onClick={() => {
                    const branch = selectedBranchDetail.branch;
                    const client = selectedBranchDetail.client;
                    setSelectedBranchDetail(null);
                    if (branch.currentAuditId) {
                      onOpenAudit(branch.currentAuditId, branch, client);
                    } else if (client) {
                      onStartNewForBranch(branch, client);
                    }
                  }}
                  className="px-6 py-2.5 bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold rounded-xl shadow-lg"
                >
                  Ir al Estudio Técnico →
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
