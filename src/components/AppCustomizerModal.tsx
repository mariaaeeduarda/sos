import React, { useState } from 'react';
import { AppCustomization, AppIconType } from '../types';
import {
  Palette,
  Shield,
  Heart,
  Calculator,
  Utensils,
  Sun,
  FileText,
  Lock,
  Key,
  LogOut,
  X,
  Check
} from 'lucide-react';

interface AppCustomizerModalProps {
  customization: AppCustomization;
  onSaveCustomization: (customization: AppCustomization) => void;
  onLogout: () => void;
  onClose: () => void;
}

export const AppCustomizerModal: React.FC<AppCustomizerModalProps> = ({
  customization,
  onSaveCustomization,
  onLogout,
  onClose,
}) => {
  const [appName, setAppName] = useState(customization.name || 'SOS Mulher');
  const [appSubtitle, setAppSubtitle] = useState(customization.subtitle || 'Rede de Proteção');
  const [pin, setPin] = useState('');
  const [selectedIcon, setSelectedIcon] = useState<AppIconType>(customization.icon || 'shield');

  const presets = [
    { name: 'SOS Mulher', subtitle: 'Rede de Proteção & Apoio', icon: 'shield' as AppIconType },
    { name: 'Calculadora Padrão', subtitle: 'Utilitário do Sistema', icon: 'calculator' as AppIconType },
    { name: 'Caderno de Receitas', subtitle: 'Minhas receitas favoritas', icon: 'utensils' as AppIconType },
    { name: 'Bloco de Notas', subtitle: 'Anotações diárias', icon: 'file' as AppIconType },
    { name: 'Previsão do Tempo', subtitle: 'Clima e temperatura', icon: 'sun' as AppIconType },
  ];

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const newPin = pin.trim();
    let hashedPin = customization.unlockPin || '';
    
    if (newPin) {
      const encoder = new TextEncoder();
      const data = encoder.encode(newPin);
      const hashBuffer = await crypto.subtle.digest('SHA-256', data);
      const hashArray = Array.from(new Uint8Array(hashBuffer));
      hashedPin = hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
    } else if (!hashedPin) {
      const encoder = new TextEncoder();
      const data = encoder.encode('190');
      const hashBuffer = await crypto.subtle.digest('SHA-256', data);
      const hashArray = Array.from(new Uint8Array(hashBuffer));
      hashedPin = hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
    }

    onSaveCustomization({
      name: appName.trim() || 'SOS Mulher',
      subtitle: appSubtitle.trim(),
      icon: selectedIcon,
      unlockPin: hashedPin,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl p-5 max-w-sm w-full max-h-[90vh] overflow-y-auto shadow-2xl space-y-4">
        <div className="flex items-center justify-between pb-2 border-b border-slate-200">
          <div className="flex items-center gap-2">
            <Palette className="w-5 h-5 text-[#701a75]" />
            <h3 className="font-black text-sm text-slate-900">Personalização & Camuflagem</h3>
          </div>
          <button onClick={onClose} className="p-1 text-slate-400 hover:text-slate-700">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Quick Presets */}
        <div>
          <label className="text-xs font-bold text-slate-700 block mb-1.5">
            Modelos de Camuflagem Rápida:
          </label>
          <div className="grid grid-cols-2 gap-2">
            {presets.map((p) => (
              <button
                key={p.name}
                type="button"
                onClick={() => {
                  setAppName(p.name);
                  setAppSubtitle(p.subtitle);
                  setSelectedIcon(p.icon);
                }}
                className="p-2.5 rounded-2xl bg-slate-50 hover:bg-pink-50 border border-slate-200 hover:border-pink-300 text-left text-xs transition"
              >
                <div className="font-bold text-slate-800">{p.name}</div>
                <div className="text-[10px] text-slate-400 truncate">{p.subtitle}</div>
              </button>
            ))}
          </div>
        </div>

        <form onSubmit={handleSave} className="space-y-3 pt-2">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Nome de Exibição do App:
            </label>
            <input
              type="text"
              value={appName}
              onChange={(e) => setAppName(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-3.5 py-2 text-xs focus:outline-none focus:border-[#701a75]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Subtítulo / Descrição:
            </label>
            <input
              type="text"
              value={appSubtitle}
              onChange={(e) => setAppSubtitle(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-3.5 py-2 text-xs focus:outline-none focus:border-[#701a75]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              PIN Secreto de Desbloqueio (ex: 190):
            </label>
            <input
              type="text"
              value={pin}
              maxLength={6}
              onChange={(e) => setPin(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-3.5 py-2 text-xs focus:outline-none focus:border-[#701a75]"
            />
            <p className="text-[10px] text-slate-400 mt-0.5">
              Digite este código na Calculadora Discreta + "=" para retornar ao SOS.
            </p>
          </div>

          <div className="pt-2 flex gap-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 bg-slate-100 text-slate-700 font-bold py-2.5 rounded-2xl text-xs"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="flex-1 bg-[#701a75] hover:bg-[#58135c] text-white font-bold py-2.5 rounded-2xl text-xs shadow-md"
            >
              Salvar Alterações
            </button>
          </div>
        </form>

        {/* Logout */}
        <div className="pt-3 border-t border-slate-100">
          <button
            onClick={onLogout}
            className="w-full bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold py-2.5 rounded-2xl text-xs flex items-center justify-center gap-2 transition"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sair / Trocar Usuária</span>
          </button>
        </div>
      </div>
    </div>
  );
};
