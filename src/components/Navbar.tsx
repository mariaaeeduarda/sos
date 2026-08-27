import React, { useState } from 'react';
import { EyeOff, Phone, ChevronDown, Palette, Shield } from 'lucide-react';
import { DisguiseMode, AppCustomization } from '../types';
import { ICON_MAP } from './AppCustomizerModal';

interface NavbarProps {
  onActivateDisguise: (mode: DisguiseMode) => void;
  onOpenContactsModal: () => void;
  onQuickPanic: () => void;
  onOpenCustomizer: () => void;
  onOpenAdmin?: () => void;
  userRole?: string;
  disguiseMode: DisguiseMode;
  customization: AppCustomization;
}

export const Navbar: React.FC<NavbarProps> = ({
  onActivateDisguise,
  onOpenCustomizer,
  onOpenAdmin,
  userRole,
  customization,
}) => {
  const [showDisguiseMenu, setShowDisguiseMenu] = useState(false);

  const handleSelectDisguise = (mode: DisguiseMode) => {
    setShowDisguiseMenu(false);
    onActivateDisguise(mode);
  };

  const IconComponent = ICON_MAP[customization.icon] || ICON_MAP.shield;
  const isAdminUser = userRole === 'superadmin' || userRole === 'admin';

  return (
    <header className="bg-white/90 backdrop-blur-md text-slate-800 border-b border-slate-200/80 sticky top-0 z-40 shadow-xs">
      <div className="max-w-md sm:max-w-2xl mx-auto px-4 py-3 flex items-center justify-between gap-3">
        {/* App Title & Brand */}
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-9 h-9 rounded-2xl bg-[#fce7f3] text-[#701a75] border border-pink-200/80 flex items-center justify-center shrink-0 shadow-xs">
            <IconComponent className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <h1 className="font-bold text-sm sm:text-base text-slate-900 tracking-tight leading-tight truncate">
                {customization.name}
              </h1>
              {isAdminUser && (
                <span className="bg-purple-100 text-purple-800 text-[10px] font-bold px-1.5 py-0.2 rounded-md border border-purple-200 uppercase shrink-0">
                  {userRole}
                </span>
              )}
            </div>
            {customization.subtitle && (
              <p className="text-[11px] text-slate-500 hidden sm:block truncate">
                {customization.subtitle}
              </p>
            )}
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2 shrink-0">
          {/* Admin Panel Button for Admins */}
          {isAdminUser && onOpenAdmin && (
            <button
              onClick={onOpenAdmin}
              className="bg-slate-900 hover:bg-slate-800 text-white font-bold px-3 py-1.5 rounded-2xl text-xs flex items-center gap-1.5 transition shadow-xs"
              title="Acessar Painel de Gestão e Usuários"
            >
              <Shield className="w-3.5 h-3.5 text-purple-400" />
              <span className="hidden xs:inline">Admin</span>
            </button>
          )}

          {/* Customizer App Button */}
          <button
            onClick={onOpenCustomizer}
            className="p-2 text-slate-500 hover:text-[#701a75] hover:bg-pink-50 rounded-2xl transition text-xs font-medium"
            title="Personalizar Nome e Ícone do App"
          >
            <Palette className="w-4 h-4" />
          </button>

          {/* Quick Disguise Button Dropdown */}
          <div className="relative">
            <button
              onClick={() => setShowDisguiseMenu(!showDisguiseMenu)}
              className="bg-slate-100 hover:bg-slate-150 text-slate-700 font-medium px-3 py-1.5 rounded-2xl text-xs flex items-center gap-1.5 transition border border-slate-200/60"
              title="Ativar modo disfarce rápido"
            >
              <EyeOff className="w-3.5 h-3.5 text-slate-500" />
              <span>Disfarçar</span>
              <ChevronDown className="w-3 h-3 opacity-60" />
            </button>

            {/* Disguise Options Dropdown */}
            {showDisguiseMenu && (
              <div className="absolute right-0 mt-2 w-52 bg-white border border-slate-200 rounded-3xl shadow-xl py-2 text-xs z-50 text-slate-700">
                <div className="px-3.5 py-1.5 text-[10px] uppercase font-bold text-slate-400 tracking-wider">
                  Tela de Disfarce:
                </div>
                <button
                  onClick={() => handleSelectDisguise('CALCULATOR')}
                  className="w-full text-left px-3.5 py-2 hover:bg-pink-50 hover:text-[#701a75] flex items-center justify-between transition"
                >
                  <span>🧮 Calculadora</span>
                </button>
                <button
                  onClick={() => handleSelectDisguise('RECIPES')}
                  className="w-full text-left px-3.5 py-2 hover:bg-pink-50 hover:text-[#701a75] flex items-center justify-between transition"
                >
                  <span>🍲 Receitas</span>
                </button>
                <button
                  onClick={() => handleSelectDisguise('WEATHER')}
                  className="w-full text-left px-3.5 py-2 hover:bg-pink-50 hover:text-[#701a75] flex items-center justify-between transition"
                >
                  <span>☀️ Clima & Tempo</span>
                </button>
                <button
                  onClick={() => handleSelectDisguise('NOTES')}
                  className="w-full text-left px-3.5 py-2 hover:bg-pink-50 hover:text-[#701a75] flex items-center justify-between transition"
                >
                  <span>📝 Bloco de Notas</span>
                </button>
              </div>
            )}
          </div>

          {/* Direct Emergency Call Button */}
          <a
            href="tel:190"
            className="bg-rose-600 hover:bg-rose-700 text-white font-bold px-3.5 py-1.5 rounded-2xl text-xs flex items-center gap-1.5 transition shadow-xs"
          >
            <Phone className="w-3.5 h-3.5" /> 190
          </a>
        </div>
      </div>
    </header>
  );
};
