import React, { useState } from 'react';
import { EyeOff, Phone, ChevronDown, Settings2, Palette } from 'lucide-react';
import { DisguiseMode, AppCustomization } from '../types';
import { ICON_MAP } from './AppCustomizerModal';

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
  customization,
}) => {
  const [showDisguiseMenu, setShowDisguiseMenu] = useState(false);

  const handleSelectDisguise = (mode: DisguiseMode) => {
    setShowDisguiseMenu(false);
    onActivateDisguise(mode);
  };

  const IconComponent = ICON_MAP[customization.icon] || ICON_MAP.shield;

  return (
    <header className="bg-[#25162a] text-white shadow-xl border-b border-white/5 sticky top-0 z-40">
      <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between gap-3">
        {/* App Title & Brand */}
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-pink-500 to-purple-600 flex items-center justify-center shadow-md shadow-pink-950/40 shrink-0">
            <IconComponent className="w-5 h-5 text-white" />
          </div>
          <div className="min-w-0">
            <h1 className="font-bold text-base sm:text-lg text-white tracking-tight leading-tight truncate">
              {customization.name}
            </h1>
            {customization.subtitle && (
              <p className="text-[11px] text-pink-200/60 hidden sm:block truncate">
                {customization.subtitle}
              </p>
            )}
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2 shrink-0">
          {/* Customizer App Name & Icon Button */}
          <button
            onClick={onOpenCustomizer}
            className="p-2 bg-[#2d1b36] hover:bg-[#3a2245] text-pink-200 border border-white/10 rounded-xl transition flex items-center gap-1.5 text-xs font-semibold"
            title="Personalizar Nome e Ícone do App"
          >
            <Palette className="w-4 h-4 text-pink-300" />
            <span className="hidden md:inline">Personalizar App</span>
          </button>

          {/* Quick Disguise Button Dropdown */}
          <div className="relative">
            <button
              onClick={() => setShowDisguiseMenu(!showDisguiseMenu)}
              className="bg-[#2d1b36] hover:bg-[#3a2245] text-pink-200 border border-white/10 font-semibold px-3 py-2 rounded-xl text-xs flex items-center gap-1.5 transition shadow-sm"
              title="Ativar modo disfarce rápido"
            >
              <EyeOff className="w-3.5 h-3.5 text-pink-400" />
              <span className="hidden xs:inline">Sair Rápido</span>
              <ChevronDown className="w-3 h-3 opacity-70" />
            </button>

            {/* Disguise Options Dropdown */}
            {showDisguiseMenu && (
              <div className="absolute right-0 mt-2 w-56 bg-[#25162a] border border-white/10 rounded-2xl shadow-2xl py-2 text-xs z-50 text-white animate-fade-in">
                <div className="px-3.5 py-1 text-[10px] uppercase font-bold text-pink-300/80 tracking-wider">
                  Escolha a Tela de Disfarce:
                </div>
                <button
                  onClick={() => handleSelectDisguise('CALCULATOR')}
                  className="w-full text-left px-3.5 py-2 hover:bg-[#3a2245] flex items-center justify-between transition"
                >
                  <span>🧮 Calculadora Financeira</span>
                </button>
                <button
                  onClick={() => handleSelectDisguise('RECIPES')}
                  className="w-full text-left px-3.5 py-2 hover:bg-[#3a2245] flex items-center justify-between transition"
                >
                  <span>🍲 Caderno de Receitas</span>
                </button>
                <button
                  onClick={() => handleSelectDisguise('WEATHER')}
                  className="w-full text-left px-3.5 py-2 hover:bg-[#3a2245] flex items-center justify-between transition"
                >
                  <span>☀️ Previsão do Tempo</span>
                </button>
                <button
                  onClick={() => handleSelectDisguise('NOTES')}
                  className="w-full text-left px-3.5 py-2 hover:bg-[#3a2245] flex items-center justify-between transition"
                >
                  <span>📝 Bloco de Notas</span>
                </button>
                <div className="border-t border-white/10 my-1"></div>
                <button
                  onClick={() => {
                    setShowDisguiseMenu(false);
                    onOpenCustomizer();
                  }}
                  className="w-full text-left px-3.5 py-2 hover:bg-[#3a2245] text-pink-300 flex items-center gap-1.5 transition font-semibold"
                >
                  <Palette className="w-3.5 h-3.5" />
                  <span>Trocar Nome e Ícone do App</span>
                </button>
              </div>
            )}
          </div>

          {/* Direct Emergency Call Button */}
          <a
            href="tel:190"
            className="bg-rose-600 hover:bg-rose-500 text-white font-extrabold px-3 py-2 rounded-xl text-xs flex items-center gap-1.5 transition shadow-md shadow-rose-950/60"
          >
            <Phone className="w-3.5 h-3.5" /> 190
          </a>
        </div>
      </div>
    </header>
  );
};

