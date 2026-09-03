import React from 'react';
import { DisguiseMode, AppCustomization } from '../types';
import {
  Shield,
  Calculator,
  Users,
  Settings,
  AlertTriangle,
  Lock,
  Sparkles
} from 'lucide-react';

interface NavbarProps {
  onActivateDisguise: (mode: DisguiseMode) => void;
  onOpenContactsModal: () => void;
  onQuickPanic: () => void;
  onOpenCustomizer: () => void;
  disguiseMode: DisguiseMode;
  customization: AppCustomization;
}

export const Navbar: React.FC<NavbarProps> = ({
  onActivateDisguise,
  onOpenContactsModal,
  onQuickPanic,
  onOpenCustomizer,
  customization
}) => {
  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-pink-100/80 px-4 pt-[max(0.625rem,env(safe-area-inset-top,8px))] pb-2.5 shadow-xs select-none">
      <div className="max-w-md sm:max-w-2xl mx-auto flex items-center justify-between">
        {/* Brand */}
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#701a75] to-[#db2777] flex items-center justify-center text-white shadow-xs">
            <Shield className="w-4 h-4" />
          </div>
          <div>
            <h1 className="text-sm font-extrabold text-[#701a75] tracking-tight leading-none">
              {customization.name || 'SOS Mulher'}
            </h1>
            <span className="text-[10px] text-slate-400 font-medium">
              Rede de Proteção Ativa
            </span>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="flex items-center gap-1.5">
          {/* Quick Disguise to Calculator */}
          <button
            onClick={() => onActivateDisguise('CALCULATOR')}
            title="Camuflar como Calculadora"
            className="flex items-center gap-1 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold px-3 py-2 rounded-xl text-xs transition active:scale-95 touch-manipulation min-h-[38px]"
          >
            <Calculator className="w-4 h-4 text-slate-600" />
            <span className="hidden xs:inline">Disfarce</span>
          </button>

          {/* Quick SOS Panic */}
          <button
            onClick={onQuickPanic}
            title="Ativar Pânico"
            className="flex items-center gap-1 bg-rose-600 hover:bg-rose-700 text-white font-bold px-3.5 py-2 rounded-xl text-xs shadow-xs transition active:scale-95 animate-pulse touch-manipulation min-h-[38px]"
          >
            <AlertTriangle className="w-4 h-4" />
            <span>SOS</span>
          </button>

          {/* Settings Customizer */}
          <button
            onClick={onOpenCustomizer}
            title="Configurações"
            className="p-2 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-xl transition touch-manipulation min-w-[38px] min-h-[38px] flex items-center justify-center"
          >
            <Settings className="w-4 h-4" />
          </button>
        </div>
      </div>
    </header>
  );
};
