import React, { useState } from 'react';
import { UserRole, RoleTask, SimulatedProfile } from '../types';
import { SIMULATED_PROFILES, getProfileByRole } from '../constants/simulatedProfiles';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  currentRole: UserRole;
  currentUserName?: string;
  currentUser?: string;
  onSwitchRole: (role: UserRole, userName: string) => void;
  tasks: RoleTask[];
  onUpdateTaskStatus: (taskId: string, status: RoleTask['status']) => void;
  onAddTask: (task: Omit<RoleTask, 'id' | 'createdAt'>) => void;
  onExecuteAction: (actionKey: RoleTask['actionKey']) => void;
}

export default function ProfileTaskManager({
  isOpen,
  onClose,
  currentRole,
  currentUserName,
  currentUser,
  onSwitchRole,
  tasks,
  onUpdateTaskStatus,
  onAddTask,
  onExecuteAction
}: Props) {
  const [selectedFilter, setSelectedFilter] = useState<'all' | 'pendiente' | 'en_proceso' | 'completada'>('all');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [showNewTaskModal, setShowNewTaskModal] = useState(false);
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskDesc, setNewTaskDesc] = useState('');
  const [newTaskCategory, setNewTaskCategory] = useState<RoleTask['category']>('Comercial');
  const [newTaskPriority, setNewTaskPriority] = useState<RoleTask['priority']>('alta');
  const [newTaskTarget, setNewTaskTarget] = useState('');
  const [newTaskDueDate, setNewTaskDueDate] = useState('Hoy, 18:00 hrs');

  if (!isOpen) return null;

  const currentProfile = getProfileByRole(currentRole);
  
  // Tareas filtradas para el rol actual
  const roleTasks = tasks.filter(t => t.role === currentRole);
  const filteredTasks = roleTasks.filter(t => {
    const matchesStatus = selectedFilter === 'all' || t.status === selectedFilter;
    const matchesCategory = selectedCategory === 'all' || t.category === selectedCategory;
    return matchesStatus && matchesCategory;
  });

  const pendingCount = roleTasks.filter(t => t.status === 'pendiente').length;
  const inProgressCount = roleTasks.filter(t => t.status === 'en_proceso').length;
  const completedCount = roleTasks.filter(t => t.status === 'completada').length;
  const totalCount = roleTasks.length;
  const completionPercentage = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  const handleCreateTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;

    onAddTask({
      role: currentRole,
      title: newTaskTitle.trim(),
      description: newTaskDesc.trim() || 'Tarea asignada en simulación de rol.',
      category: newTaskCategory,
      priority: newTaskPriority,
      status: 'pendiente',
      dueDate: newTaskDueDate || 'Hoy',
      targetEntity: newTaskTarget.trim() || undefined,
      actionKey: 'open_commercial_dashboard'
    });

    setNewTaskTitle('');
    setNewTaskDesc('');
    setNewTaskTarget('');
    setShowNewTaskModal(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-slate-900/70 backdrop-blur-sm animate-fade-in">
      <div className="bg-white dark:bg-[#202124] w-full max-w-5xl max-h-[92vh] rounded-3xl border border-slate-200 dark:border-[#3c4043] shadow-2xl flex flex-col overflow-hidden animate-slide-up">
        
        {/* Modal Header */}
        <div className="p-6 border-b border-slate-100 dark:border-[#3c4043] bg-gradient-to-r from-slate-50 to-white dark:from-slate-900/50 dark:to-[#202124] flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-14 h-14 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center text-3xl shadow-sm">
              {currentProfile.avatarIcon}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className={`text-xs font-bold px-3 py-0.5 rounded-full uppercase border ${currentProfile.badgeColor}`}>
                  {currentProfile.title}
                </span>
                <span className="text-xs text-slate-400">ID: {currentProfile.role}</span>
              </div>
              <h2 className="text-xl font-bold text-slate-900 dark:text-white mt-1">
                {currentUserName || currentProfile.name}
              </h2>
              <p className="text-xs text-slate-500 flex items-center gap-2 mt-0.5">
                <span>📍 {currentProfile.zone}</span>
                <span>•</span>
                <span>✉️ {currentProfile.email}</span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 self-end md:self-auto">
            <button
              onClick={() => setShowNewTaskModal(true)}
              className="px-4 py-2 bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold rounded-xl transition flex items-center gap-2 shadow-sm"
            >
              <span>➕</span>
              <span>Nueva Tarea</span>
            </button>
            <button
              onClick={onClose}
              className="p-2.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-600 transition"
              title="Cerrar"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>

        {/* Profile Fast Switcher Bar */}
        <div className="px-6 py-3 bg-slate-100/80 dark:bg-slate-800/40 border-b border-slate-200 dark:border-slate-800 flex items-center gap-2 overflow-x-auto custom-scrollbar">
          <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider whitespace-nowrap mr-1">
            Simular Rol:
          </span>
          {SIMULATED_PROFILES.map(p => {
            const isCurrent = p.role === currentRole;
            const pTasks = tasks.filter(t => t.role === p.role && t.status !== 'completada').length;
            return (
              <button
                key={p.id}
                onClick={() => onSwitchRole(p.role, p.name)}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-bold transition whitespace-nowrap ${
                  isCurrent
                    ? 'bg-brand-600 text-white shadow-sm'
                    : 'bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-brand-400'
                }`}
              >
                <span>{p.avatarIcon}</span>
                <span>{p.title.split(' ')[0]} {p.title.split(' ')[1] || ''}</span>
                {pTasks > 0 && (
                  <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-bold ${
                    isCurrent ? 'bg-white/20 text-white' : 'bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300'
                  }`}>
                    {pTasks}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto custom-scrollbar p-6 space-y-6">
          
          {/* Metrics & Responsibilities Card */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            {/* Progress Card */}
            <div className="bg-slate-50 dark:bg-slate-800/50 rounded-2xl p-5 border border-slate-200/80 dark:border-slate-700 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Avance del Perfil</span>
                  <span className="text-xs font-bold text-brand-600 dark:text-brand-400">{completionPercentage}% Cumplido</span>
                </div>
                <div className="w-full bg-slate-200 dark:bg-slate-700 h-2.5 rounded-full overflow-hidden mt-3">
                  <div 
                    className="bg-brand-600 h-full rounded-full transition-all duration-500" 
                    style={{ width: `${completionPercentage}%` }}
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2 mt-4 pt-3 border-t border-slate-200 dark:border-slate-700/60 text-center">
                <div className="bg-white dark:bg-slate-800 p-2 rounded-xl border border-slate-200/60 dark:border-slate-700">
                  <span className="text-lg font-bold text-red-600 dark:text-red-400 block">{pendingCount}</span>
                  <span className="text-[10px] font-semibold text-slate-500">Pendientes</span>
                </div>
                <div className="bg-white dark:bg-slate-800 p-2 rounded-xl border border-slate-200/60 dark:border-slate-700">
                  <span className="text-lg font-bold text-amber-600 dark:text-amber-400 block">{inProgressCount}</span>
                  <span className="text-[10px] font-semibold text-slate-500">En Curso</span>
                </div>
                <div className="bg-white dark:bg-slate-800 p-2 rounded-xl border border-slate-200/60 dark:border-slate-700">
                  <span className="text-lg font-bold text-emerald-600 dark:text-emerald-400 block">{completedCount}</span>
                  <span className="text-[10px] font-semibold text-slate-500">Completadas</span>
                </div>
              </div>
            </div>

            {/* Scope / Responsibilities */}
            <div className="lg:col-span-2 bg-slate-50 dark:bg-slate-800/50 rounded-2xl p-5 border border-slate-200/80 dark:border-slate-700">
              <h3 className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2.5 flex items-center gap-2">
                <span>🎯</span>
                <span>Alcance y Responsabilidades Clave del Rol</span>
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed mb-3">
                {currentProfile.description}
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {currentProfile.responsibilities.map((resp, i) => (
                  <div key={i} className="flex items-start gap-2 text-xs text-slate-700 dark:text-slate-300 bg-white dark:bg-slate-800/80 p-2 rounded-xl border border-slate-200/60 dark:border-slate-700">
                    <span className="text-brand-500 font-bold">✓</span>
                    <span className="line-clamp-2">{resp}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Task Filters and List */}
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2">
              <div className="flex items-center gap-2">
                <h3 className="text-base font-bold text-slate-800 dark:text-white flex items-center gap-2">
                  <span>📋</span>
                  <span>Tareas Asignadas al Perfil ({filteredTasks.length})</span>
                </h3>
              </div>

              {/* Status & Category Filters */}
              <div className="flex flex-wrap items-center gap-2">
                <div className="flex bg-slate-100 dark:bg-slate-800 p-1 rounded-xl border border-slate-200 dark:border-slate-700">
                  <button
                    onClick={() => setSelectedFilter('all')}
                    className={`px-3 py-1 rounded-lg text-xs font-bold transition ${
                      selectedFilter === 'all' ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm' : 'text-slate-500'
                    }`}
                  >
                    Todas ({totalCount})
                  </button>
                  <button
                    onClick={() => setSelectedFilter('pendiente')}
                    className={`px-3 py-1 rounded-lg text-xs font-bold transition ${
                      selectedFilter === 'pendiente' ? 'bg-white dark:bg-slate-700 text-red-600 shadow-sm' : 'text-slate-500'
                    }`}
                  >
                    Pendientes ({pendingCount})
                  </button>
                  <button
                    onClick={() => setSelectedFilter('en_proceso')}
                    className={`px-3 py-1 rounded-lg text-xs font-bold transition ${
                      selectedFilter === 'en_proceso' ? 'bg-white dark:bg-slate-700 text-amber-600 shadow-sm' : 'text-slate-500'
                    }`}
                  >
                    En Curso ({inProgressCount})
                  </button>
                  <button
                    onClick={() => setSelectedFilter('completada')}
                    className={`px-3 py-1 rounded-lg text-xs font-bold transition ${
                      selectedFilter === 'completada' ? 'bg-white dark:bg-slate-700 text-emerald-600 shadow-sm' : 'text-slate-500'
                    }`}
                  >
                    Listas ({completedCount})
                  </button>
                </div>
              </div>
            </div>

            {/* Task Items */}
            {filteredTasks.length === 0 ? (
              <div className="text-center py-12 bg-slate-50 dark:bg-slate-900/40 rounded-2xl border border-dashed border-slate-300 dark:border-slate-700">
                <span className="text-4xl mb-3 block">🎉</span>
                <h4 className="text-sm font-bold text-slate-700 dark:text-slate-300">No hay tareas en esta categoría</h4>
                <p className="text-xs text-slate-500 mt-1">Todas las tareas asignadas han sido procesadas para este filtro.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {filteredTasks.map(task => {
                  const isDone = task.status === 'completada';
                  const isProgress = task.status === 'en_proceso';

                  return (
                    <div
                      key={task.id}
                      className={`p-5 rounded-2xl border transition-all duration-200 flex flex-col justify-between ${
                        isDone
                          ? 'bg-slate-50/80 dark:bg-slate-900/30 border-slate-200 dark:border-slate-800 opacity-75'
                          : isProgress
                          ? 'bg-amber-50/30 dark:bg-amber-950/10 border-amber-200 dark:border-amber-900/40 shadow-sm'
                          : 'bg-white dark:bg-[#202124] border-slate-200 dark:border-slate-700 hover:border-brand-400 dark:hover:border-brand-600 shadow-sm'
                      }`}
                    >
                      <div>
                        {/* Header Badge */}
                        <div className="flex items-center justify-between gap-2 mb-2.5">
                          <div className="flex items-center gap-2">
                            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase border ${
                              task.category === 'Comercial' ? 'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-900/30 dark:text-blue-300 dark:border-blue-800' :
                              task.category === 'Supervisión' ? 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-900/30 dark:text-emerald-300 dark:border-emerald-800' :
                              task.category === 'Técnica' ? 'bg-purple-50 text-purple-700 border-purple-200 dark:bg-purple-900/30 dark:text-purple-300 dark:border-purple-800' :
                              task.category === 'Fiscalización' ? 'bg-slate-100 text-slate-700 border-slate-300 dark:bg-slate-800 dark:text-slate-300' :
                              'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-900/30 dark:text-amber-300'
                            }`}>
                              {task.category}
                            </span>
                            
                            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                              task.priority === 'alta' ? 'bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300' :
                              task.priority === 'media' ? 'bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300' :
                              'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
                            }`}>
                              Prioridad {task.priority}
                            </span>
                          </div>

                          <span className="text-[11px] font-semibold text-slate-400">
                            ⏱️ {task.dueDate}
                          </span>
                        </div>

                        {/* Title & Desc */}
                        <h4 className={`text-sm font-bold leading-snug mb-1.5 ${isDone ? 'line-through text-slate-500' : 'text-slate-900 dark:text-white'}`}>
                          {task.title}
                        </h4>
                        <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed mb-3">
                          {task.description}
                        </p>

                        {task.targetEntity && (
                          <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 px-2.5 py-1 rounded-lg mb-3">
                            <span>🏢</span>
                            <span className="truncate max-w-[280px]">{task.targetEntity}</span>
                          </div>
                        )}
                      </div>

                      {/* Action Bar */}
                      <div className="pt-3 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between gap-2 mt-2">
                        {/* Status selector */}
                        <select
                          value={task.status}
                          onChange={(e) => onUpdateTaskStatus(task.id, e.target.value as RoleTask['status'])}
                          className={`text-xs font-bold rounded-xl px-2.5 py-1.5 border outline-none cursor-pointer transition ${
                            isDone ? 'bg-emerald-50 text-emerald-700 border-emerald-300 dark:bg-emerald-950/40 dark:text-emerald-300' :
                            isProgress ? 'bg-amber-50 text-amber-700 border-amber-300 dark:bg-amber-950/40 dark:text-amber-300' :
                            'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                          }`}
                        >
                          <option value="pendiente">🔴 Pendiente</option>
                          <option value="en_proceso">🟡 En Curso</option>
                          <option value="completada">🟢 Completada</option>
                        </select>

                        {/* Action launcher */}
                        <button
                          onClick={() => {
                            if (task.actionKey) {
                              onExecuteAction(task.actionKey);
                              onClose();
                            }
                          }}
                          className="px-3 py-1.5 bg-brand-50 hover:bg-brand-100 dark:bg-brand-950/40 dark:hover:bg-brand-900/50 text-brand-600 dark:text-brand-300 text-xs font-bold rounded-xl transition flex items-center gap-1.5"
                        >
                          <span>Ejecutar</span>
                          <span>→</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Modal Footer */}
        <div className="p-4 px-6 border-t border-slate-100 dark:border-[#3c4043] bg-slate-50 dark:bg-[#202124] flex items-center justify-between">
          <div className="text-xs text-slate-500 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
            <span>Simulador de Roles Ley 21.659 activo</span>
          </div>
          <button
            onClick={onClose}
            className="px-6 py-2 bg-slate-900 hover:bg-black text-white dark:bg-white dark:text-slate-900 text-xs font-bold rounded-xl transition shadow-sm"
          >
            Entendido / Continuar
          </button>
        </div>

      </div>

      {/* Mini Modal para Nueva Tarea */}
      {showNewTaskModal && (
        <div className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-fade-in">
          <div className="bg-white dark:bg-[#202124] w-full max-w-lg rounded-3xl p-6 border border-slate-200 dark:border-[#3c4043] shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <h3 className="font-bold text-base text-slate-900 dark:text-white flex items-center gap-2">
                <span>➕</span>
                <span>Asignar Nueva Tarea a {currentProfile.title}</span>
              </h3>
              <button onClick={() => setShowNewTaskModal(false)} className="text-slate-400 hover:text-slate-600">✕</button>
            </div>

            <form onSubmit={handleCreateTask} className="space-y-4">
              <div>
                <label className="text-xs font-bold uppercase text-slate-500">Título de la Tarea</label>
                <input
                  type="text"
                  value={newTaskTitle}
                  onChange={(e) => setNewTaskTitle(e.target.value)}
                  placeholder="Ej: Visar acta de mitigación de cámaras"
                  className="w-full mt-1 px-4 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-xs outline-none text-slate-900 dark:text-white"
                  required
                />
              </div>

              <div>
                <label className="text-xs font-bold uppercase text-slate-500">Descripción / Instrucción</label>
                <textarea
                  value={newTaskDesc}
                  onChange={(e) => setNewTaskDesc(e.target.value)}
                  placeholder="Detalle de lo que el perfil debe ejecutar..."
                  className="w-full mt-1 px-4 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-xs outline-none text-slate-900 dark:text-white min-h-[70px]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold uppercase text-slate-500">Categoría</label>
                  <select
                    value={newTaskCategory}
                    onChange={(e) => setNewTaskCategory(e.target.value as any)}
                    className="w-full mt-1 px-3 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-xs outline-none text-slate-900 dark:text-white"
                  >
                    <option value="Comercial">Comercial</option>
                    <option value="Técnica">Técnica</option>
                    <option value="Supervisión">Supervisión</option>
                    <option value="Fiscalización">Fiscalización</option>
                    <option value="Administrativa">Administrativa</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs font-bold uppercase text-slate-500">Prioridad</label>
                  <select
                    value={newTaskPriority}
                    onChange={(e) => setNewTaskPriority(e.target.value as any)}
                    className="w-full mt-1 px-3 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-xs outline-none text-slate-900 dark:text-white"
                  >
                    <option value="alta">Alta</option>
                    <option value="media">Media</option>
                    <option value="baja">Baja</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold uppercase text-slate-500">Cliente / Sucursal Objetivo</label>
                  <input
                    type="text"
                    value={newTaskTarget}
                    onChange={(e) => setNewTaskTarget(e.target.value)}
                    placeholder="Ej: Mall Plaza Oeste"
                    className="w-full mt-1 px-3 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-xs outline-none text-slate-900 dark:text-white"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold uppercase text-slate-500">Plazo / Vencimiento</label>
                  <input
                    type="text"
                    value={newTaskDueDate}
                    onChange={(e) => setNewTaskDueDate(e.target.value)}
                    placeholder="Ej: Hoy, 18:00 hrs"
                    className="w-full mt-1 px-3 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-xs outline-none text-slate-900 dark:text-white"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowNewTaskModal(false)}
                  className="px-4 py-2 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-bold text-slate-600 dark:text-slate-300"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-brand-600 hover:bg-brand-700 text-white rounded-xl text-xs font-bold transition shadow-sm"
                >
                  Guardar Tarea
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
