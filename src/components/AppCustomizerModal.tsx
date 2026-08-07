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
    label: '🛡️ Original (SOS Mulher)',
    config: {
      name: 'SOS Mulher • Nova Serrana & Região',
      subtitle: 'Apoio discreto, contatos de emergência e botão de pânico GPS',
      icon: 'shield',
    },
  },
  {
    label: '🧮 Calculadora Financeira',
    config: {
      name: 'Minhas Finanças & Gastos',
      subtitle: 'Controle de despesas pessoais e planejamento mensal',
      icon: 'calculator',
    },
  },
  {
    label: '🍲 Caderno de Receitas',
    config: {
      name: 'Receitas Favoritas',
      subtitle: 'Guia de culinária e pratos do dia a dia',
      icon: 'utensils',
    },
  },
  {
    label: '☀️ Previsão do Tempo',
    config: {
      name: 'Clima & Tempo Local',
      subtitle: 'Previsão meteorológica e temperaturas em tempo real',
      icon: 'sun',
    },
  },
  {
    label: '📝 Bloco de Notas Pessoal',
    config: {
      name: 'Minhas Anotações',
      subtitle: 'Lista de tarefas, compromissos e lembretes diários',
      icon: 'file',
    },
  },
  {
    label: '🌸 Diário Pessoal',
    config: {
      name: 'Meu Diário Secreto',
      subtitle: 'Pensamentos, metas e registros do dia',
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
      name: 'SOS Mulher • Nova Serrana & Região',
      subtitle: 'Apoio discreto, contatos de emergência e botão de pânico GPS',
      icon: 'shield',
    };
    setName(defaultVal.name);
    setSubtitle(defaultVal.subtitle);
    setSelectedIcon(defaultVal.icon);
  };

  const ActiveIconComponent = ICON_MAP[selectedIcon] || Shield;

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 animate-fade-in">
      <div className="bg-[#25162a] text-white border border-white/10 rounded-3xl p-6 w-full max-w-lg shadow-2xl space-y-6 max-h-[90vh] overflow-y-auto scrollbar-thin">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/10 pb-4">
          <div className="flex items-center gap-2.5">
            <div className="p-2.5 bg-pink-500/20 text-pink-300 rounded-xl border border-pink-500/30">
              <Palette className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-lg text-white">Personalizar App</h3>
              <p className="text-xs text-pink-200/70">
                Altere o nome e o ícone do aplicativo para sua preferência ou disfarce.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-pink-200/60 hover:text-white hover:bg-white/10 rounded-xl transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Live Preview Box */}
        <div className="space-y-2">
          <label className="text-xs font-bold text-pink-300 uppercase tracking-wider block">
            Pré-visualização do Topo (Como aparecerá na tela)
          </label>
          <div className="bg-[#1a0f1d] p-4 rounded-2xl border border-white/10 flex items-center gap-3 shadow-inner">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-pink-500 to-purple-600 flex items-center justify-center shadow-md shrink-0">
              <ActiveIconComponent className="w-5 h-5 text-white" />
            </div>
            <div className="min-w-0 flex-1">
              <h1 className="font-bold text-sm text-white truncate">{name || 'Nome do Aplicativo'}</h1>
              <p className="text-[11px] text-pink-200/60 truncate">
                {subtitle || 'Subtítulo do aplicativo'}
              </p>
            </div>
          </div>
        </div>

        {/* Presets */}
        <div className="space-y-2">
          <label className="text-xs font-bold text-pink-300 uppercase tracking-wider block">
            Modelos Rápidos de Disfarce
          </label>
          <div className="grid grid-cols-2 gap-2">
            {PRESETS.map((preset, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => handleApplyPreset(preset.config)}
                className="text-left p-2.5 bg-[#2d1b36] hover:bg-[#3a2245] border border-white/5 rounded-xl text-xs font-medium text-pink-100 transition flex items-center justify-between"
              >
                <span className="truncate">{preset.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Custom Form */}
        <div className="space-y-4 pt-2 border-t border-white/10">
          <div>
            <label className="text-xs font-semibold text-pink-200 mb-1 block">
              Nome do Aplicativo
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ex: Minhas Finanças, Bloco de Notas, etc."
              className="w-full bg-[#1a0f1d] border border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder-pink-200/40 focus:outline-none focus:border-pink-500 transition"
              maxLength={45}
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-pink-200 mb-1 block">
              Subtítulo / Descrição Curta
            </label>
            <input
              type="text"
              value={subtitle}
              onChange={(e) => setSubtitle(e.target.value)}
              placeholder="Ex: Anotações pessoais e diário"
              className="w-full bg-[#1a0f1d] border border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder-pink-200/40 focus:outline-none focus:border-pink-500 transition"
              maxLength={80}
            />
          </div>

          {/* Icon Selector Grid */}
          <div>
            <label className="text-xs font-semibold text-pink-200 mb-2 block">
              Escolha o Ícone do Aplicativo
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
                    className={`p-3 rounded-2xl flex flex-col items-center justify-center transition border ${
                      isSelected
                        ? 'bg-pink-600 text-white border-pink-400 shadow-lg scale-105'
                        : 'bg-[#1a0f1d] text-pink-200/70 hover:text-white hover:bg-white/10 border-white/5'
                    }`}
                  >
                    <IconComp className="w-5 h-5" />
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center justify-between pt-4 border-t border-white/10">
          <button
            type="button"
            onClick={handleReset}
            className="text-xs text-pink-300/80 hover:text-white flex items-center gap-1 transition"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Padrão (SOS)
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-medium text-pink-200 hover:bg-white/10 transition"
            >
              Cancelar
            </button>
            <button
              type="button"
              onClick={handleSave}
              className="px-5 py-2.5 rounded-xl text-xs font-extrabold bg-gradient-to-r from-pink-500 to-purple-600 hover:from-pink-600 hover:to-purple-700 text-white transition shadow-lg flex items-center gap-1.5"
            >
              <Check className="w-4 h-4" /> Salvar Nome e Ícone
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
