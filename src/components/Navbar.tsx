import React, { useState } from 'react';
import { Shield, Lock, EyeOff, Phone, ChevronDown, Check } from 'lucide-react';
import { DisguiseMode } from '../types';

interface NavbarProps {
  onActivateDisguise: (mode: DisguiseMode) => void;
  onOpenContactsModal: () => void;
  onQuickPanic: () => void;
  disguiseMode: DisguiseMode;
}

export const Navbar: React.FC<NavbarProps> = ({
  onActivateDisguise,
  onOpenContactsModal,
  onQuickPanic,
}) => {
  const [showDisguiseMenu, setShowDisguiseMenu] = useState(false);

  const handleSelectDisguise = (mode: DisguiseMode) => {
    setShowDisguiseMenu(false);
    onActivateDisguise(mode);
  };

  return (
    <header className="bg-[#25162a] text-white shadow-xl border-b border-white/5 sticky top-0 z-40">
      <div className="max-w-5xl mx-auto px-4 py-3.5 flex items-center justify-between">
        {/* App Title & Brand */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-pink-500 to-purple-600 flex items-center justify-center shadow-md shadow-pink-950/40">
            <Shield className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="font-bold text-base sm:text-lg text-white tracking-tight leading-tight flex items-center gap-2">
              <span>SOS Mulher • Nova Serrana & Região</span>
            </h1>
            <p className="text-[11px] text-pink-200/60 hidden sm:block">
              Apoio discreto, contatos de emergência e botão de pânico GPS
            </p>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2.5">
          {/* Quick Disguise Button Dropdown */}
          <div className="relative">
            <button
              onClick={() => setShowDisguiseMenu(!showDisguiseMenu)}
              className="bg-[#2d1b36] hover:bg-[#3a2245] text-pink-200 border border-white/10 font-semibold px-3.5 py-2 rounded-xl text-xs flex items-center gap-1.5 transition shadow-sm"
              title="Ativar modo disfarce rápido"
            >
              <EyeOff className="w-3.5 h-3.5 text-pink-400" />
              <span className="hidden xs:inline">Sair Rápido</span>
              <ChevronDown className="w-3 h-3 opacity-70" />
            </button>

            {/* Disguise Options Dropdown */}
            {showDisguiseMenu && (
              <div className="absolute right-0 mt-2 w-52 bg-[#25162a] border border-white/10 rounded-2xl shadow-2xl py-2 text-xs z-50 text-white animate-fade-in">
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
              </div>
            )}
          </div>

          {/* Direct Emergency Call Button */}
          <a
            href="tel:190"
            className="bg-rose-600 hover:bg-rose-500 text-white font-extrabold px-3.5 py-2 rounded-xl text-xs flex items-center gap-1.5 transition shadow-md shadow-rose-950/60"
          >
            <Phone className="w-3.5 h-3.5" /> 190
          </a>
        </div>
      </div>
    </header>
  );
};
