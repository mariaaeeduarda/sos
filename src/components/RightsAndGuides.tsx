import React, { useState } from 'react';
import { BookOpen, ShieldCheck, ChevronDown, ChevronUp, Sparkles, CheckCircle, Info } from 'lucide-react';
import { LEGAL_GUIDES } from '../data/supportData';
import { LegalGuideItem } from '../types';

interface RightsAndGuidesProps {
  onOpenAiAssistant: (topic?: string) => void;
}

export const RightsAndGuides: React.FC<RightsAndGuidesProps> = ({ onOpenAiAssistant }) => {
  const [expandedId, setExpandedId] = useState<string | null>('medida-protetiva');

  const toggleExpand = (id: string) => {
    setExpandedId(expandedId === id ? null : id);
  };

  return (
    <div className="space-y-4">
      {/* Header Banner */}
      <div className="bg-white text-slate-800 p-5 rounded-3xl border border-slate-200/80 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-4">
        <div>
          <span className="text-[10px] font-bold tracking-wider uppercase text-[#831843] bg-[#fce7f3] px-3 py-0.5 rounded-full border border-pink-200">
            Guia de Direitos & Segurança
          </span>
          <h3 className="font-bold text-base text-slate-900 mt-2">Orientações Legais & Medidas Protetivas</h3>
          <p className="text-xs text-slate-500 mt-1 max-w-xl leading-relaxed">
            Como solicitar Medidas Protetivas de Urgência, os 5 tipos de violência e plano seguro de emergência.
          </p>
        </div>

        <button
          onClick={() => onOpenAiAssistant()}
          className="w-full sm:w-auto bg-[#fce7f3] hover:bg-pink-200 text-[#831843] border border-pink-200 font-semibold py-2.5 px-4 rounded-2xl text-xs flex items-center justify-center gap-2 transition whitespace-nowrap"
        >
          <Sparkles className="w-3.5 h-3.5 text-[#701a75]" /> Tirar Dúvidas com IA
        </button>
      </div>

      {/* Accordion / List of Guides */}
      <div className="space-y-3">
        {LEGAL_GUIDES.map((guide: LegalGuideItem) => {
          const isOpen = expandedId === guide.id;

          return (
            <div
              key={guide.id}
              className={`bg-white rounded-3xl border transition-all overflow-hidden shadow-xs ${
                isOpen ? 'border-pink-300 ring-2 ring-pink-100' : 'border-slate-200/80 hover:border-slate-300'
              }`}
            >
              {/* Header Bar */}
              <div
                onClick={() => toggleExpand(guide.id)}
                className="p-4 sm:p-5 flex items-center justify-between cursor-pointer select-none transition"
              >
                <div className="flex items-center gap-3.5">
                  <div className={`p-2.5 rounded-2xl ${isOpen ? 'bg-[#fbcfe8] text-[#701a75]' : 'bg-slate-100 text-slate-600'}`}>
                    <BookOpen className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="text-[10px] font-semibold text-slate-400">
                      {guide.badge}
                    </span>
                    <h4 className="font-bold text-sm text-slate-900">{guide.title}</h4>
                    <p className="text-xs text-slate-500">{guide.summary}</p>
                  </div>
                </div>

                <div className="text-slate-400 p-1">
                  {isOpen ? <ChevronUp className="w-4 h-4 text-slate-700" /> : <ChevronDown className="w-4 h-4" />}
                </div>
              </div>

              {/* Expanded Details */}
              {isOpen && (
                <div className="p-5 border-t border-slate-100 bg-[#fdfafb] space-y-4 text-xs text-slate-700">
                  <div>
                    <h5 className="font-bold text-slate-900 mb-2.5 flex items-center gap-2 text-xs uppercase tracking-wide">
                      <ShieldCheck className="w-4 h-4 text-[#701a75]" /> Como funciona:
                    </h5>
                    <ul className="space-y-2">
                      {guide.details.map((detail, idx) => (
                        <li key={idx} className="flex items-start gap-2.5 bg-white p-3 rounded-2xl border border-pink-100 shadow-xs">
                          <CheckCircle className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                          <span className="leading-relaxed text-slate-700 text-xs">{detail}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Action Tips */}
                  <div className="bg-white border border-pink-150 p-4 rounded-2xl space-y-2 shadow-xs">
                    <h5 className="font-bold text-slate-900 flex items-center gap-1.5 text-xs">
                      <Info className="w-4 h-4 text-[#701a75]" /> Dicas de Proteção & Segurança:
                    </h5>
                    <ul className="space-y-1.5 text-xs text-slate-600">
                      {guide.actionTips.map((tip, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <span className="text-[#701a75] font-bold">•</span>
                          <span>{tip}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Quick AI assistance button */}
                  <div className="pt-1 flex justify-end">
                    <button
                      onClick={() => onOpenAiAssistant(guide.title)}
                      className="text-xs font-semibold text-[#831843] bg-[#fce7f3] hover:bg-pink-200 px-3.5 py-2 rounded-2xl border border-pink-200 transition flex items-center gap-1.5"
                    >
                      <Sparkles className="w-3.5 h-3.5 text-[#701a75]" /> Perguntar sobre {guide.title}
                    </button>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
