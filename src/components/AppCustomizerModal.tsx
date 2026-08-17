import React, { useState } from 'react';
import {
  Shield,
  Heart,
  Calculator,
  Utensils,
  Sun,
  FileText,
  Flower2,
  Sparkles,
  BookOpen,
  Lock,
  Smile,
  X,
  Check,
  RotateCcw,
  Palette
} from 'lucide-react';
import { AppCustomization, AppIconType } from '../types';

interface AppCustomizerModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentCustomization: AppCustomization;
  onSave: (customization: AppCustomization) => void;
}

export const ICON_MAP: Record<AppIconType, React.FC<{ className?: string }>> = {
  shield: Shield,
  heart: Heart,
  calculator: Calculator,
  utensils: Utensils,
  sun: Sun,
  file: FileText,
  flower: Flower2,
  sparkles: Sparkles,
  book: BookOpen,
  lock: Lock,
  smile: Smile,
};

const PRESETS: Array<{ label: string; config: AppCustomization }> = [
  {
    label: '🛡️ SOS Mulher (Padrão)',
    config: {
      name: 'SOS Mulher',
      subtitle: 'Rede de Proteção & Apoio de Emergência',
      icon: 'shield',
    },
  },
  {
    label: '🧮 Minhas Finanças',
    config: {
      name: 'Minhas Finanças',
      subtitle: 'Controle de despesas e planejamento',
      icon: 'calculator',
    },
  },
  {
    label: '🍲 Caderno de Receitas',
    config: {
      name: 'Receitas Favoritas',
      subtitle: 'Guia de culinária e pratos caseiros',
      icon: 'utensils',
    },
  },
  {
    label: '☀️ Tempo & Clima',
    config: {
      name: 'Clima Local',
      subtitle: 'Previsão meteorológica do dia',
      icon: 'sun',
    },
  },
  {
    label: '📝 Bloco de Notas',
    config: {
      name: 'Minhas Anotações',
      subtitle: 'Lembretes diários e compromissos',
      icon: 'file',
    },
  },
  {
    label: '🌸 Meu Diário',
    config: {
      name: 'Meu Diário',
      subtitle: 'Pensamentos e anotações pessoais',
      icon: 'flower',
    },
  },
];

export const AppCustomizerModal: React.FC<AppCustomizerModalProps> = ({
  isOpen,
  onClose,
  currentCustomization,
  onSave,
}) => {
  const [name, setName] = useState(currentCustomization.name);
  const [subtitle, setSubtitle] = useState(currentCustomization.subtitle);
  const [selectedIcon, setSelectedIcon] = useState<AppIconType>(currentCustomization.icon);

  if (!isOpen) return null;

  const handleApplyPreset = (presetConfig: AppCustomization) => {
    setName(presetConfig.name);
    setSubtitle(presetConfig.subtitle);
    setSelectedIcon(presetConfig.icon);
  };

  const handleSave = () => {
    const updated: AppCustomization = {
      name: name.trim() || 'SOS Mulher',
      subtitle: subtitle.trim(),
      icon: selectedIcon,
    };
    onSave(updated);
    onClose();
  };

  const handleReset = () => {
    const defaultVal: AppCustomization = {
      name: 'SOS Mulher',
      subtitle: 'Rede de Proteção & Apoio de Emergência',
      icon: 'shield',
    };
    setName(defaultVal.name);
    setSubtitle(defaultVal.subtitle);
    setSelectedIcon(defaultVal.icon);
  };

  const ActiveIconComponent = ICON_MAP[selectedIcon] || Shield;

  return (
    <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white text-slate-800 border border-slate-200 rounded-3xl p-6 w-full max-w-lg shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-150 pb-3">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-[#fce7f3] text-[#701a75] rounded-2xl border border-pink-200">
              <Palette className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-base text-slate-900">Personalizar Aplicativo</h3>
              <p className="text-xs text-slate-500">
                Altere o nome e ícone para sua preferência ou disfarce
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-xl transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Live Preview Box */}
        <div className="space-y-1.5">
          <label className="text-[11px] font-semibold text-slate-600 block">
            Pré-visualização do Topo
          </label>
          <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-200 flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-[#fce7f3] text-[#701a75] border border-pink-200 flex items-center justify-center shrink-0 shadow-xs">
              <ActiveIconComponent className="w-4 h-4" />
            </div>
            <div className="min-w-0 flex-1">
              <h1 className="font-bold text-sm text-slate-900 truncate">{name || 'Nome do Aplicativo'}</h1>
              <p className="text-xs text-slate-500 truncate">
                {subtitle || 'Subtítulo do aplicativo'}
              </p>
            </div>
          </div>
        </div>

        {/* Presets */}
        <div className="space-y-1.5">
          <label className="text-[11px] font-semibold text-slate-600 block">
            Modelos Rápidos de Disfarce
          </label>
          <div className="grid grid-cols-2 gap-2">
            {PRESETS.map((preset, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => handleApplyPreset(preset.config)}
                className="text-left p-2.5 bg-slate-50 hover:bg-pink-50 border border-slate-200 hover:border-pink-200 rounded-2xl text-xs font-semibold text-slate-700 hover:text-[#701a75] transition flex items-center justify-between truncate"
              >
                <span className="truncate">{preset.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Custom Form */}
        <div className="space-y-3 pt-1 border-t border-slate-150">
          <div>
            <label className="text-[11px] font-semibold text-slate-600 mb-1 block">
              Nome do Aplicativo
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ex: Minhas Finanças"
              className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-3.5 py-2 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:border-pink-300 focus:bg-white transition"
              maxLength={45}
            />
          </div>

          <div>
            <label className="text-[11px] font-semibold text-slate-600 mb-1 block">
              Subtítulo / Descrição
            </label>
            <input
              type="text"
              value={subtitle}
              onChange={(e) => setSubtitle(e.target.value)}
              placeholder="Ex: Anotações pessoais"
              className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-3.5 py-2 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:border-pink-300 focus:bg-white transition"
              maxLength={80}
            />
          </div>

          {/* Icon Selector Grid */}
          <div>
            <label className="text-[11px] font-semibold text-slate-600 mb-1.5 block">
              Ícone
            </label>
            <div className="grid grid-cols-6 gap-2">
              {(Object.keys(ICON_MAP) as AppIconType[]).map((iconKey) => {
                const IconComp = ICON_MAP[iconKey];
                const isSelected = selectedIcon === iconKey;
                return (
                  <button
                    key={iconKey}
                    type="button"
                    onClick={() => setSelectedIcon(iconKey)}
                    className={`p-3 rounded-2xl flex items-center justify-center transition border ${
                      isSelected
                        ? 'bg-[#fce7f3] text-[#701a75] border-pink-300 ring-2 ring-pink-100 shadow-xs'
                        : 'bg-slate-50 text-slate-500 hover:text-slate-800 hover:bg-slate-100 border-slate-200'
                    }`}
                  >
                    <IconComp className="w-4 h-4" />
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center justify-between pt-3 border-t border-slate-150">
          <button
            type="button"
            onClick={handleReset}
            className="text-xs text-slate-500 hover:text-slate-800 flex items-center gap-1 transition"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Padrão (SOS)
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-2xl text-xs font-semibold text-slate-600 hover:bg-slate-100 transition"
            >
              Cancelar
            </button>
            <button
              type="button"
              onClick={handleSave}
              className="px-5 py-2 rounded-2xl text-xs font-bold bg-[#fce7f3] hover:bg-pink-200 text-[#831843] border border-pink-200 transition shadow-xs flex items-center gap-1.5"
            >
              <Check className="w-3.5 h-3.5" /> Salvar
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
