import React, { useState } from 'react';
import { UserRole, AuditRecord, RoleTask } from '../types';
import { getProfileByRole } from '../constants/simulatedProfiles';
import SentryGuardLogo from './SentryGuardLogo';

interface Props {
  onStartNew: () => void;
  onResume: (id: string) => void;
  onOpenCommercialDashboard?: () => void;
  onOpenSupervisorInbox?: () => void;
  onOpenTaskManager?: () => void;
  onOpenSPDRiskManagement?: () => void;
  userRole: UserRole;
  userName: string;
  audits: AuditRecord[];
  tasks?: RoleTask[];
  onExecuteTaskAction?: (actionKey: RoleTask['actionKey']) => void;
  onUpdateTaskStatus?: (taskId: string, status: RoleTask['status']) => void;
}

export const WelcomeScreen: React.FC<Props> = ({ 
  onStartNew, 
  onResume, 
  onOpenCommercialDashboard,
  onOpenSupervisorInbox,
  onOpenTaskManager,
  onOpenSPDRiskManagement,
  userRole, 
  userName, 
  audits,
  tasks = [],
  onExecuteTaskAction,
  onUpdateTaskStatus
}) => {
  const profile = getProfileByRole(userRole);
  const sortedAudits = [...audits].sort((a, b) => b.lastModified - a.lastModified);
  const lastActiveAudit = sortedAudits[0];

  const roleTasks = tasks.filter(t => t.role === userRole);
  const pendingTasks = roleTasks.filter(t => t.status !== 'completada');

  return (
    <div className="min-h-screen bg-[#fcfcfd] text-[#16191f] font-sans selection:bg-[#074ce0]/10 selection:text-[#074ce0]">
      
      {/* Top Utility Bar */}
      <header className="border-b border-[#dde0e6] bg-[#ffffff] sticky top-0 z-30">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <SentryGuardLogo className="h-8 w-auto" />
            <div className="h-4 w-px bg-[#dde0e6] hidden sm:block"></div>
            <span className="text-xs font-semibold uppercase tracking-wider text-[#454c58] hidden sm:inline font-mono">
              DS 209 • Ley 21.659
            </span>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 text-xs text-[#454c58]">
              <span className="w-2 h-2 rounded-full bg-[#074ce0]"></span>
              <span className="font-medium">{profile.title}</span>
              <span className="text-[#dde0e6]">/</span>
              <span className="text-[#454c58] hidden md:inline">{userName}</span>
            </div>

            {onOpenSPDRiskManagement && (
              <button
                onClick={onOpenSPDRiskManagement}
                className="px-3 py-1.5 bg-[#ffffff] border border-[#074ce0] text-[#074ce0] hover:bg-[#074ce0]/5 text-xs font-bold rounded-[6px] transition-colors flex items-center gap-1.5 shadow-2xs"
              >
                <span>🏛️</span>
                <span className="hidden sm:inline">Gestión SPD</span>
              </button>
            )}

            {onOpenTaskManager && (
              <button
                onClick={onOpenTaskManager}
                className="dp-btn-secondary text-xs py-1.5 px-3"
              >
                <span>Tareas ({pendingTasks.length})</span>
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="max-w-6xl mx-auto px-6 py-12 space-y-16">
        
        {/* HERO SECTION: 1.45:1 split text column beside product diagram */}
        <section className="grid grid-cols-1 lg:grid-cols-[1.45fr_1fr] gap-12 items-center">
          
          {/* Left: Wide Text Column */}
          <div className="space-y-6">
            <div className="flex items-center gap-2 text-xs font-medium text-[#454c58]">
              <span className="text-[#074ce0] font-semibold">{profile.avatarIcon} Perfil Activo</span>
              <span aria-hidden="true">·</span>
              <span>{profile.title}</span>
              <span aria-hidden="true">·</span>
              <span>{profile.zone}</span>
            </div>

            <h1 className="font-display text-4xl sm:text-5xl font-bold tracking-tight text-[#16191f] leading-[1.08]">
              Evaluación Técnica de Seguridad y Gestión de Riesgo Corporativo
            </h1>

            <p className="text-[#454c58] text-base sm:text-lg leading-relaxed max-w-xl">
              Plataforma especializada para cuantificar la vulnerabilidad operativa de entidades comerciales e industriales en Chile. Consolide carteras de clientes por RUT y formalice planes de acción bajo el <strong>Decreto Supremo 209</strong> y la <strong>Ley 21.659</strong>.
            </p>

            {/* Action buttons */}
            <div className="flex flex-wrap items-center gap-3 pt-2">
              {onOpenSPDRiskManagement && (
                <button 
                  onClick={onOpenSPDRiskManagement}
                  className="px-4 py-2.5 bg-[#ffffff] border-2 border-[#074ce0] text-[#074ce0] hover:bg-[#074ce0]/5 font-bold rounded-[8px] text-sm transition-all shadow-xs flex items-center gap-2"
                >
                  <span>🏛️</span>
                  <span>Gestión Administrativa SPD (Res. 1820)</span>
                </button>
              )}

              <button 
                onClick={userRole === 'supervisor' && onOpenSupervisorInbox ? onOpenSupervisorInbox : onStartNew}
                className="dp-btn-primary"
              >
                <span>{userRole === 'supervisor' ? 'Abrir Bandeja de Visación' : 'Iniciar Nueva Evaluación'}</span>
                <span aria-hidden="true">→</span>
              </button>

              {onOpenCommercialDashboard && (
                <button 
                  onClick={onOpenCommercialDashboard}
                  className="dp-btn-secondary"
                >
                  <span>Cartera Multi-Sucursal (RUT)</span>
                </button>
              )}

              {lastActiveAudit && (
                <button 
                  onClick={() => onResume(lastActiveAudit.id)}
                  className="dp-btn-secondary"
                >
                  <span>Reanudar {lastActiveAudit.entidad ? lastActiveAudit.entidad.slice(0, 18) + '...' : 'Borrador'}</span>
                </button>
              )}
            </div>
          </div>

          {/* Right: Compact Converging Product Diagram */}
          <div className="relative flex items-center justify-center p-6 bg-[#f3f4f6] rounded-[16px] border border-[#dde0e6] overflow-hidden min-h-[340px]">
            {/* Background orbit lines */}
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <div className="w-64 h-64 rounded-full border border-[#dde0e6]/70"></div>
              <div className="absolute w-44 h-44 rounded-full border border-[#dde0e6]"></div>
            </div>

            {/* Converging Input Nodes (DS 209, Res 1820, Ley 21.659, OS-10) */}
            <div className="relative w-full max-w-[320px] h-[280px]">
              
              {/* Top-left input tile */}
              <div className="absolute top-2 left-0 bg-[#ffffff] border border-[#dde0e6] rounded-[8px] p-2.5 shadow-sm text-left w-36">
                <span className="block text-[10px] font-mono text-[#074ce0] uppercase tracking-wider font-semibold">Norma Legal</span>
                <span className="block text-xs font-semibold text-[#16191f]">DS 209 Min. Int.</span>
                <span className="block text-[10px] text-[#454c58]">Vulnerabilidad Física</span>
              </div>

              {/* Top-right input tile */}
              <div className="absolute top-2 right-0 bg-[#ffffff] border border-[#dde0e6] rounded-[8px] p-2.5 shadow-sm text-left w-36">
                <span className="block text-[10px] font-mono text-[#074ce0] uppercase tracking-wider font-semibold">Matriz Técnica</span>
                <span className="block text-xs font-semibold text-[#16191f]">Res. Exenta 1820 SPD</span>
                <span className="block text-[10px] text-[#454c58]">12 Factores de Riesgo</span>
              </div>

              {/* Central Engine: Blue Gradient Disc */}
              <div className="absolute inset-0 m-auto w-28 h-28 rounded-full bg-gradient-to-b from-[#074ce0] to-[#053292] text-white flex flex-col items-center justify-center shadow-lg p-2 text-center z-10">
                <div className="w-7 h-7 mb-0.5 text-white/90">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" fill="currentColor" fillOpacity="0.2" />
                    <path d="M9 12l2 2 4-4" />
                  </svg>
                </div>
                <span className="font-display text-[11px] font-bold tracking-tight uppercase leading-none">FACTOR</span>
                <span className="text-[9px] font-mono text-white/80">PROTEGE</span>
                <span className="text-[8px] text-white/60 mt-0.5">BI Engine</span>
              </div>

              {/* Bottom-left input tile */}
              <div className="absolute bottom-2 left-0 bg-[#ffffff] border border-[#dde0e6] rounded-[8px] p-2.5 shadow-sm text-left w-36">
                <span className="block text-[10px] font-mono text-[#074ce0] uppercase tracking-wider font-semibold">Personal</span>
                <span className="block text-xs font-semibold text-[#16191f]">Dotación Operativa</span>
                <span className="block text-[10px] text-[#454c58]">Guardias y Turnos</span>
              </div>

              {/* Bottom-right input tile */}
              <div className="absolute bottom-2 right-0 bg-[#ffffff] border border-[#dde0e6] rounded-[8px] p-2.5 shadow-sm text-left w-36">
                <span className="block text-[10px] font-mono text-[#074ce0] uppercase tracking-wider font-semibold">Gobernanza</span>
                <span className="block text-xs font-semibold text-[#16191f]">Ley 21.659</span>
                <span className="block text-[10px] text-[#454c58]">Seguridad Privada</span>
              </div>

            </div>
          </div>

        </section>

        {/* RULED STRIP OF SUPPORTING FACTS */}
        <section className="border-y border-[#dde0e6] py-6 grid grid-cols-2 md:grid-cols-4 gap-6">
          <div>
            <span className="font-display text-2xl md:text-3xl font-bold text-[#16191f] block tracking-tight">
              12 Factores
            </span>
            <span className="text-xs text-[#454c58] mt-1 block">
              Indicadores ponderados Resolución 1820
            </span>
          </div>

          <div>
            <span className="font-display text-2xl md:text-3xl font-bold text-[#16191f] block tracking-tight">
              DS 209
            </span>
            <span className="text-xs text-[#454c58] mt-1 block">
              Evaluación estructural de medidas físicas
            </span>
          </div>

          <div>
            <span className="font-display text-2xl md:text-3xl font-bold text-[#16191f] block tracking-tight">
              RUT Único
            </span>
            <span className="text-xs text-[#454c58] mt-1 block">
              Consolidación de carteras multi-sucursales
            </span>
          </div>

          <div>
            <span className="font-display text-2xl md:text-3xl font-bold text-[#074ce0] block tracking-tight">
              100% Offline
            </span>
            <span className="text-xs text-[#454c58] mt-1 block">
              Persistencia segura en base de datos local
            </span>
          </div>
        </section>

        {/* PALE-GREY SHARED FIELD: Short explanations & Role Task Cards */}
        <section className="bg-[#f3f4f6] rounded-[16px] p-8 border border-[#dde0e6] space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <span className="text-xs font-semibold text-[#074ce0] uppercase tracking-wider font-mono">
                Compromisos & Tareas
              </span>
              <h2 className="font-display text-2xl font-bold text-[#16191f] tracking-tight mt-1">
                Flujo Operacional Asignado a tu Perfil
              </h2>
            </div>

            {onOpenTaskManager && (
              <button
                onClick={onOpenTaskManager}
                className="dp-btn-secondary text-xs self-start sm:self-auto"
              >
                <span>Administrador de Tareas Completo</span>
                <span aria-hidden="true">→</span>
              </button>
            )}
          </div>

          {/* Editorial task cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {roleTasks.slice(0, 3).map((task) => (
              <div 
                key={task.id}
                className="bg-[#ffffff] border border-[#dde0e6] rounded-[12px] p-5 shadow-xs flex flex-col justify-between"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs text-[#454c58]">
                    <span className="font-semibold text-[#16191f]">{task.category}</span>
                    <span className="text-[11px] text-[#454c58] font-mono">{task.dueDate}</span>
                  </div>

                  <h3 className="font-display text-sm font-bold text-[#16191f] line-clamp-1">
                    {task.title}
                  </h3>

                  <p className="text-xs text-[#454c58] line-clamp-2 leading-relaxed">
                    {task.description}
                  </p>
                </div>

                <div className="pt-4 mt-3 border-t border-[#dde0e6] flex items-center justify-between">
                  <span className={`text-xs font-semibold ${
                    task.status === 'completada' ? 'text-emerald-700' :
                    task.status === 'en_proceso' ? 'text-amber-700' : 'text-[#074ce0]'
                  }`}>
                    {task.status === 'completada' ? 'Completada' :
                     task.status === 'en_proceso' ? 'En proceso' : 'Pendiente'}
                  </span>

                  {task.actionKey && onExecuteTaskAction && (
                    <button
                      onClick={() => onExecuteTaskAction(task.actionKey)}
                      className="text-xs font-semibold text-[#074ce0] hover:text-[#063ec0] transition-colors"
                    >
                      Ejecutar acción →
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* DARK PASSAGE 1: Process steps linked across a row & supporting benefits */}
        <section className="bg-[#16191f] text-[#fcfcfd] rounded-[16px] p-8 sm:p-12 space-y-10">
          <div>
            <span className="text-xs font-semibold text-[#074ce0] uppercase tracking-wider font-mono">
              Metodología Regulada
            </span>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#fcfcfd] tracking-tight mt-1">
              Ciclo Técnico de Auditoría y Certificación
            </h2>
            <p className="text-sm text-[#d0d4dd] max-w-2xl mt-2 leading-relaxed">
              Cumplimiento riguroso del protocolo exigido por la Subsecretaría de Prevención del Delito (SPD) y fiscalizado por Carabineros de Chile desde la inspección de terreno hasta la emisión de la resolución oficial.
            </p>
          </div>

          {/* Numbered process steps linked across a row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 pt-4 border-t border-[#454c58]/40">
            <div className="space-y-2">
              <span className="font-display text-2xl font-bold text-[#074ce0]">01</span>
              <h3 className="font-display text-base font-bold text-[#fcfcfd]">Individualización</h3>
              <p className="text-xs text-[#d0d4dd] leading-relaxed">
                RUT comercial, sucursal, representante legal, flujo de efectivo y clasificación de entorno urbano.
              </p>
            </div>

            <div className="space-y-2">
              <span className="font-display text-2xl font-bold text-[#074ce0]">02</span>
              <h3 className="font-display text-base font-bold text-[#fcfcfd]">Matriz Normativa</h3>
              <p className="text-xs text-[#d0d4dd] leading-relaxed">
                Ponderación objetiva de los 12 factores conforme a la Resolución Exenta 1820.
              </p>
            </div>

            <div className="space-y-2">
              <span className="font-display text-2xl font-bold text-[#074ce0]">03</span>
              <h3 className="font-display text-base font-bold text-[#fcfcfd]">Diagnóstico DS 209</h3>
              <p className="text-xs text-[#d0d4dd] leading-relaxed">
                Revisión perimetral, CCTV, control de accesos, alarmas monitoreadas y guardias acreditados.
              </p>
            </div>

            <div className="space-y-2">
              <span className="font-display text-2xl font-bold text-[#074ce0]">04</span>
              <h3 className="font-display text-base font-bold text-[#fcfcfd]">Visación & Plan</h3>
              <p className="text-xs text-[#d0d4dd] leading-relaxed">
                Visación por supervisor acreditado, estimación presupuestaria y seguimiento de brechas.
              </p>
            </div>
          </div>
        </section>

        {/* 3 EQUAL EDITORIAL ACTION CARDS */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
          
          {/* Card 1 */}
          <div className="bg-[#ffffff] border border-[#dde0e6] rounded-[12px] p-7 shadow-xs flex flex-col justify-between">
            <div className="space-y-3">
              <span className="text-xs font-semibold text-[#074ce0] uppercase tracking-wider font-mono">Gestión RUT</span>
              <h3 className="font-display text-lg font-bold text-[#16191f]">
                Cartera & Multi-Sucursal
              </h3>
              <p className="text-xs text-[#454c58] leading-relaxed">
                Administración integral de clientes agrupados por RUT corporativo, análisis comparativo de criticidad de sedes y asignación de ejecutivos de cuentas.
              </p>
            </div>

            <div className="pt-6">
              <button 
                onClick={onOpenCommercialDashboard || onStartNew}
                className="dp-btn-secondary w-full text-xs"
              >
                <span>Acceder a Cartera</span>
                <span aria-hidden="true">→</span>
              </button>
            </div>
          </div>

          {/* Card 2 */}
          <div className="bg-[#ffffff] border border-[#074ce0]/30 rounded-[12px] p-7 shadow-xs flex flex-col justify-between relative ring-1 ring-[#074ce0]/20">
            <div className="space-y-3">
              <span className="text-xs font-semibold text-[#074ce0] uppercase tracking-wider font-mono">
                {userRole === 'supervisor' ? 'Visación' : 'Auditoría en Terreno'}
              </span>
              <h3 className="font-display text-lg font-bold text-[#16191f]">
                {userRole === 'supervisor' ? 'Bandeja de Supervisión' : 'Nuevo Estudio Técnico'}
              </h3>
              <p className="text-xs text-[#454c58] leading-relaxed">
                {userRole === 'supervisor'
                  ? 'Revisión técnica pericial, aprobación de informes normativos y dictamen de medidas complementarias.'
                  : 'Levantamiento presencial de factores de riesgo, cálculo de score algorítmico y detección de brechas críticas.'}
              </p>
            </div>

            <div className="pt-6">
              <button 
                onClick={userRole === 'supervisor' && onOpenSupervisorInbox ? onOpenSupervisorInbox : onStartNew}
                className="dp-btn-primary w-full text-xs"
              >
                <span>{userRole === 'supervisor' ? 'Abrir Bandeja' : 'Comenzar Evaluación'}</span>
                <span aria-hidden="true">→</span>
              </button>
            </div>
          </div>

          {/* Card 3 */}
          <div className="bg-[#ffffff] border border-[#dde0e6] rounded-[12px] p-7 shadow-xs flex flex-col justify-between">
            <div className="space-y-3">
              <span className="text-xs font-semibold text-[#454c58] uppercase tracking-wider font-mono">Persistencia Local</span>
              <h3 className="font-display text-lg font-bold text-[#16191f]">
                Reanudar Borrador Activo
              </h3>
              {lastActiveAudit ? (
                <div className="p-3 bg-[#f3f4f6] border border-[#dde0e6] rounded-[8px] space-y-1">
                  <p className="text-xs font-semibold text-[#16191f] truncate">
                    {lastActiveAudit.entidad || 'Evaluación sin título'}
                  </p>
                  <p className="text-[11px] text-[#454c58]">
                    Score: {lastActiveAudit.scoreSnapshot ? lastActiveAudit.scoreSnapshot.toFixed(1) : 'Pendiente'} · Nivel {lastActiveAudit.classificationSnapshot || 'Medio'}
                  </p>
                </div>
              ) : (
                <p className="text-xs text-[#454c58] leading-relaxed">
                  No existen borradores locales pendientes. Inicie un nuevo estudio para almacenar automáticamente su progreso.
                </p>
              )}
            </div>

            <div className="pt-6">
              {lastActiveAudit ? (
                <button 
                  onClick={() => onResume(lastActiveAudit.id)}
                  className="dp-btn-secondary w-full text-xs"
                >
                  <span>Reanudar Estudio Activo</span>
                  <span aria-hidden="true">→</span>
                </button>
              ) : (
                <button 
                  disabled
                  className="dp-btn-secondary w-full text-xs opacity-50 cursor-not-allowed"
                >
                  <span>Sin Borradores</span>
                </button>
              )}
            </div>
          </div>

        </section>

        {/* PALE COMPARISON & DISCLOSURE AREA */}
        <section className="border-t border-[#dde0e6] pt-12 space-y-8">
          <div className="max-w-xl">
            <span className="text-xs font-semibold text-[#074ce0] uppercase tracking-wider font-mono">
              Fundamentos Regulatorios
            </span>
            <h2 className="font-display text-2xl font-bold text-[#16191f] tracking-tight mt-1">
              Normativa Aplicable a la Seguridad Privada en Chile
            </h2>
          </div>

          <div className="divide-y divide-[#dde0e6] border-t border-[#dde0e6]">
            
            <details className="dp-disclosure">
              <summary>
                <span>¿Qué exigencias impone el Decreto Supremo 209 del Ministerio del Interior?</span>
                <span className="dp-plus" aria-hidden="true">+</span>
              </summary>
              <div className="dp-content">
                El DS 209 reglamenta las medidas mínimas de seguridad física y electrónica que deben mantener las entidades que manejan valores y activos estratégicos. Regula especificaciones perimetrales, iluminación, cámaras de circuito cerrado con respaldo de grabación mínimo de 30 días, botones de pánico y protocolos de apertura y cierre visados por la autoridad competente.
              </div>
            </details>

            <details className="dp-disclosure">
              <summary>
                <span>¿Cómo opera la Ley 21.659 en materia de fiscalización y gobernanza corporativa?</span>
                <span className="dp-plus" aria-hidden="true">+</span>
              </summary>
              <div className="dp-content">
                La Ley 21.659 moderniza el marco de la seguridad privada en Chile, estableciendo responsabilidades directas para las empresas, requerimientos de capacitación continua del personal de guardias con certificación OS-10 de Carabineros, y auditorías técnicas periódicas para mitigar riesgos delictuales en recintos comerciales e industriales.
              </div>
            </details>

            <details className="dp-disclosure">
              <summary>
                <span>¿Cómo se calcula el índice ponderado de la Resolución Exenta 1820?</span>
                <span className="dp-plus" aria-hidden="true">+</span>
              </summary>
              <div className="dp-content">
                Se evalúan 12 factores normativos (rubro, efectividad de medidas existentes, flujo de efectivo, victimización previa, atractivo del bien, rutas de escape urbanas, entre otros). Cada variable recibe una ponderación estandarizada que categoriza a la entidad en nivel Bajo, Medio o Alto, determinando si califica legalmente como Entidad Obligada.
              </div>
            </details>

          </div>
        </section>

      </main>

      {/* DARK CLOSING AND FOOTER */}
      <footer className="bg-[#16191f] text-[#fcfcfd] border-t border-[#454c58]/30 mt-20">
        <div className="max-w-6xl mx-auto px-6 py-12 flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-3">
            <SentryGuardLogo className="h-8 w-auto" />
            <span className="text-xs text-[#d0d4dd]">
              Plataforma de Inteligencia de Seguridad Privada
            </span>
          </div>

          <div className="text-xs text-[#d0d4dd] text-center sm:text-right">
            <span>FACTOR PROTEGE BI © 2026 · Ley 21.659 y DS 209</span>
            <span className="block text-[11px] text-[#454c58] mt-0.5">República de Chile · Subsecretaría de Prevención del Delito (SPD)</span>
          </div>
        </div>
      </footer>

    </div>
  );
};

export default WelcomeScreen;
