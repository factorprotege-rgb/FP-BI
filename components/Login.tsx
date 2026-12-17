import React, { useState } from 'react';
import { UserRole } from '../types';
import { SIMULATED_PROFILES } from '../constants/simulatedProfiles';
import SentryGuardLogo from './SentryGuardLogo';

interface Props {
  onLogin: (username: string, role: UserRole) => void;
}

export const Login: React.FC<Props> = ({ onLogin }) => {
  const [activeTab, setActiveTab] = useState<'simulator' | 'credentials'>('simulator');
  const [selectedProfileId, setSelectedProfileId] = useState(SIMULATED_PROFILES[0].role);
  const [password, setPassword] = useState('factor2026');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [selectedForDetail, setSelectedForDetail] = useState<string>(SIMULATED_PROFILES[0].role);

  const handleSimulatedFastLogin = (role: UserRole, name: string) => {
    setLoading(true);
    setTimeout(() => {
      onLogin(name, role);
      setLoading(false);
    }, 350);
  };

  const handleCredentialSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    const profile = SIMULATED_PROFILES.find(p => p.role === selectedProfileId);
    if (!profile) return;

    setTimeout(() => {
      onLogin(profile.name, profile.role);
      setLoading(false);
    }, 400);
  };

  const activeDetailProfile = SIMULATED_PROFILES.find(p => p.role === selectedForDetail) || SIMULATED_PROFILES[0];

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 sm:p-8 bg-[#fcfcfd] text-[#16191f] font-sans selection:bg-[#074ce0]/10 selection:text-[#074ce0]">
      
      {/* Container Box */}
      <div className="w-full max-w-5xl bg-[#ffffff] border border-[#dde0e6] rounded-[16px] shadow-sm p-6 sm:p-10 flex flex-col space-y-8 animate-slide-up">
        
        {/* Top Branding & Header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 border-b border-[#dde0e6] pb-6">
          <div className="flex items-center gap-4">
            <SentryGuardLogo className="h-10 w-auto" />
            <div className="h-6 w-px bg-[#dde0e6] hidden sm:block"></div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold text-[#074ce0] uppercase tracking-wider font-mono">
                  Ley 21.659 · DS 209
                </span>
              </div>
              <p className="text-xs text-[#454c58] mt-0.5">
                Plataforma de Auditoría Técnica, Evaluación de Vulnerabilidades y Gestión Comercial
              </p>
            </div>
          </div>

          {/* Mode Switcher Tabs */}
          <div className="flex bg-[#f3f4f6] p-1 rounded-[10px] border border-[#dde0e6] self-stretch sm:self-auto">
            <button
              onClick={() => setActiveTab('simulator')}
              className={`flex items-center gap-2 px-4 py-2 rounded-[8px] text-xs font-semibold transition-all ${
                activeTab === 'simulator'
                  ? 'bg-[#ffffff] text-[#074ce0] shadow-xs'
                  : 'text-[#454c58] hover:text-[#16191f]'
              }`}
            >
              <span>⚡</span>
              <span>Simulador por Perfil</span>
            </button>
            <button
              onClick={() => setActiveTab('credentials')}
              className={`flex items-center gap-2 px-4 py-2 rounded-[8px] text-xs font-semibold transition-all ${
                activeTab === 'credentials'
                  ? 'bg-[#ffffff] text-[#074ce0] shadow-xs'
                  : 'text-[#454c58] hover:text-[#16191f]'
              }`}
            >
              <span>🔑</span>
              <span>Credenciales</span>
            </button>
          </div>
        </div>

        {/* TAB 1: SIMULATION MODE */}
        {activeTab === 'simulator' && (
          <div className="space-y-6">
            
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-2">
              <div>
                <h2 className="font-display text-2xl font-bold text-[#16191f] tracking-tight">
                  Seleccione un Perfil para Iniciar la Operación
                </h2>
                <p className="text-xs text-[#454c58] mt-1">
                  Cada rol cuenta con responsabilidades normativas, permisos y tareas asignadas diferenciadas:
                </p>
              </div>
              <span className="text-xs font-mono font-semibold text-[#454c58] bg-[#f3f4f6] border border-[#dde0e6] px-3 py-1 rounded-[6px] self-start md:self-auto">
                5 Roles Parametrizados
              </span>
            </div>

            {/* Profile Grid Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {SIMULATED_PROFILES.map((profile) => {
                const pendingTasks = profile.tasks.filter(t => t.status !== 'completada').length;
                const isSelected = selectedForDetail === profile.role;

                return (
                  <div
                    key={profile.id}
                    onClick={() => setSelectedForDetail(profile.role)}
                    className={`p-5 rounded-[12px] border transition-all duration-160 flex flex-col justify-between cursor-pointer ${
                      isSelected
                        ? 'border-[#074ce0] bg-[#ffffff] shadow-sm ring-1 ring-[#074ce0]'
                        : 'border-[#dde0e6] bg-[#fcfcfd] hover:border-[#c7cbd3] hover:bg-[#ffffff]'
                    }`}
                  >
                    <div>
                      {/* Top Header of Card */}
                      <div className="flex items-start justify-between gap-3 mb-3">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-[8px] bg-[#f3f4f6] border border-[#dde0e6] flex items-center justify-center text-xl">
                            {profile.avatarIcon}
                          </div>
                          <div>
                            <span className="text-[10px] font-mono font-semibold text-[#074ce0] uppercase tracking-wider block">
                              {profile.role.replace('_', ' ')}
                            </span>
                            <h3 className="font-display text-sm font-bold text-[#16191f]">
                              {profile.name}
                            </h3>
                          </div>
                        </div>

                        {pendingTasks > 0 && (
                          <span className="text-[10px] font-semibold px-2 py-0.5 rounded-[4px] bg-[#f3f4f6] text-[#454c58] border border-[#dde0e6]">
                            {pendingTasks} tareas
                          </span>
                        )}
                      </div>

                      {/* Cargo and Zone */}
                      <div className="space-y-1 mb-3">
                        <p className="text-xs font-semibold text-[#16191f]">
                          {profile.title}
                        </p>
                        <p className="text-[11px] text-[#454c58] truncate">
                          Zona: {profile.zone}
                        </p>
                      </div>

                      {/* Preview of key tasks */}
                      <div className="space-y-1 pt-2 border-t border-[#dde0e6] mb-4">
                        <span className="text-[10px] uppercase font-semibold text-[#454c58] tracking-wider block">
                          Tareas Clave:
                        </span>
                        {profile.tasks.slice(0, 2).map(t => (
                          <div key={t.id} className="text-[11px] text-[#454c58] flex items-start gap-1.5 truncate">
                            <span className="text-[#074ce0] font-bold">·</span>
                            <span className="truncate">{t.title}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Fast Login Button */}
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleSimulatedFastLogin(profile.role, profile.name);
                      }}
                      disabled={loading}
                      className={isSelected ? 'dp-btn-primary w-full text-xs py-2' : 'dp-btn-secondary w-full text-xs py-2'}
                    >
                      <span>Ingresar como {profile.title.split(' ')[0]}</span>
                      <span aria-hidden="true">→</span>
                    </button>
                  </div>
                );
              })}
            </div>

            {/* Selected Profile Detail Banner (Pale-grey field) */}
            <div className="bg-[#f3f4f6] rounded-[12px] p-5 border border-[#dde0e6] flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
              <div className="flex items-start gap-3">
                <span className="text-2xl mt-0.5">{activeDetailProfile.avatarIcon}</span>
                <div>
                  <div className="flex items-center gap-2">
                    <h4 className="font-display text-sm font-bold text-[#16191f]">
                      {activeDetailProfile.title} — {activeDetailProfile.name}
                    </h4>
                    <span className="text-xs text-[#454c58] font-mono">({activeDetailProfile.email})</span>
                  </div>
                  <p className="text-xs text-[#454c58] mt-1 max-w-2xl leading-relaxed">
                    {activeDetailProfile.description}
                  </p>
                </div>
              </div>

              <button
                onClick={() => handleSimulatedFastLogin(activeDetailProfile.role, activeDetailProfile.name)}
                disabled={loading}
                className="dp-btn-primary whitespace-nowrap self-stretch md:self-auto text-xs py-2.5 px-5"
              >
                {loading ? (
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                ) : (
                  <>
                    <span>Iniciar Simulación</span>
                    <span aria-hidden="true">→</span>
                  </>
                )}
              </button>
            </div>

          </div>
        )}

        {/* TAB 2: CREDENTIALS FORM */}
        {activeTab === 'credentials' && (
          <div className="max-w-md mx-auto w-full py-4 space-y-6">
            <div className="text-center space-y-1">
              <h2 className="font-display text-2xl font-bold text-[#16191f] tracking-tight">Acceso Corporativo</h2>
              <p className="text-xs text-[#454c58]">Ingrese sus credenciales de seguridad para validar sesión</p>
            </div>

            <form onSubmit={handleCredentialSubmit} className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-semibold uppercase text-[#454c58]">Seleccionar Perfil</label>
                <select
                  value={selectedProfileId}
                  onChange={(e) => setSelectedProfileId(e.target.value as UserRole)}
                  className="dp-input w-full px-3.5 py-2.5 text-xs font-medium"
                >
                  {SIMULATED_PROFILES.map(p => (
                    <option key={p.id} value={p.role}>
                      {p.avatarIcon} {p.title} — {p.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold uppercase text-[#454c58]">Correo Electrónico</label>
                <input
                  type="email"
                  value={SIMULATED_PROFILES.find(p => p.role === selectedProfileId)?.email || ''}
                  readOnly
                  className="dp-input w-full px-3.5 py-2.5 text-xs text-[#454c58] bg-[#f3f4f6]"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold uppercase text-[#454c58]">Contraseña Demo</label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="dp-input w-full px-3.5 py-2.5 text-xs"
                />
                <span className="text-[11px] text-[#454c58] block">Contraseña precargada para entorno de demostración.</span>
              </div>

              {error && (
                <div className="p-3 bg-red-50 text-red-700 rounded-[8px] text-xs font-medium border border-red-200">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="dp-btn-primary w-full text-xs py-3 mt-2"
              >
                {loading ? (
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                ) : (
                  <>
                    <span>Ingresar al Sistema</span>
                    <span aria-hidden="true">→</span>
                  </>
                )}
              </button>
            </form>
          </div>
        )}

        {/* Ruled Strip & Footer Info */}
        <div className="pt-6 border-t border-[#dde0e6] flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#454c58]">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-[#074ce0]"></span>
            <span>Sistema parametrizado bajo Res. Exenta N° 1820 y Decreto Supremo N° 209</span>
          </div>
          <div>FACTOR PROTEGE BI © 2026 · Seguridad Privada</div>
        </div>

      </div>

    </div>
  );
};

export default Login;
