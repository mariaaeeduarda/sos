import React, { useState } from 'react';
import { BookOpen, ShieldCheck, FileText, ChevronDown, ChevronUp, Sparkles, CheckCircle, Info } from 'lucide-react';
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
      <div className="bg-[#25162a] text-white p-5 sm:p-6 rounded-3xl shadow-xl border border-white/5 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div>
          <span className="text-[10px] font-bold uppercase tracking-widest text-pink-300 bg-pink-500/20 px-3 py-1 rounded-full border border-pink-500/30">
            Guia de Direitos & Segurança
          </span>
          <h3 className="font-bold text-lg text-white mt-2">Orientações Legais & Proteção à Mulher</h3>
          <p className="text-xs text-pink-200/70 mt-1 max-w-xl leading-relaxed">
            Saiba como funcionam as Medidas Protetivas, os 5 tipos de violência da Lei Maria da Penha e monte seu plano de segurança.
          </p>
        </div>

        <button
          onClick={() => onOpenAiAssistant()}
          className="w-full sm:w-auto bg-gradient-to-r from-pink-500 to-purple-600 hover:from-pink-600 hover:to-purple-700 text-white font-bold py-2.5 px-5 rounded-2xl text-xs flex items-center justify-center gap-2 transition shadow-lg whitespace-nowrap"
        >
          <Sparkles className="w-4 h-4 text-pink-200" /> Tirar Dúvidas com IA Segura
        </button>
      </div>

      {/* Accordion / List of Guides */}
      <div className="space-y-3">
        {LEGAL_GUIDES.map((guide: LegalGuideItem) => {
          const isOpen = expandedId === guide.id;

          return (
            <div
              key={guide.id}
              className={`bg-[#2d1b36] rounded-3xl border transition shadow-xl overflow-hidden ${
                isOpen ? 'border-pink-500/40 ring-2 ring-pink-500/20' : 'border-white/5 hover:bg-[#3a2245]'
              }`}
            >
              {/* Header Bar */}
              <div
                onClick={() => toggleExpand(guide.id)}
                className="p-5 flex items-center justify-between cursor-pointer select-none transition"
              >
                <div className="flex items-center gap-3.5">
                  <div className={`p-3 rounded-2xl ${isOpen ? 'bg-gradient-to-br from-pink-500 to-purple-600 text-white' : 'bg-[#25162a] text-pink-300 border border-white/5'}`}>
                    <FileText className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="text-[10px] font-bold text-pink-300 bg-pink-500/10 px-2.5 py-0.5 rounded-full border border-pink-500/20">
                      {guide.badge}
                    </span>
                    <h4 className="font-bold text-base text-white mt-1">{guide.title}</h4>
                    <p className="text-xs text-pink-200/60 mt-0.5">{guide.summary}</p>
                  </div>
                </div>

                <div className="text-pink-300/60 p-1">
                  {isOpen ? <ChevronUp className="w-5 h-5 text-pink-400" /> : <ChevronDown className="w-5 h-5" />}
                </div>
              </div>

              {/* Expanded Details */}
              {isOpen && (
                <div className="p-5 border-t border-white/5 bg-[#25162a]/80 space-y-4 text-xs sm:text-sm text-pink-100">
                  <div>
                    <h5 className="font-bold text-white mb-2.5 flex items-center gap-2 text-xs uppercase tracking-wider">
                      <ShieldCheck className="w-4 h-4 text-pink-400" /> Detalhes & Funcionamento na Prática:
                    </h5>
                    <ul className="space-y-2">
                      {guide.details.map((detail, idx) => (
                        <li key={idx} className="flex items-start gap-2.5 bg-[#2d1b36] p-3.5 rounded-2xl border border-white/5">
                          <CheckCircle className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
                          <span className="leading-relaxed text-pink-100/90 text-xs">{detail}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Action Tips */}
                  <div className="bg-pink-500/10 border border-pink-500/20 rounded-2xl p-4 space-y-2">
                    <h5 className="font-bold text-pink-300 flex items-center gap-2 text-xs">
                      <Info className="w-4 h-4 text-pink-400" /> Dicas Importantes de Segurança:
                    </h5>
                    <ul className="space-y-1.5 text-xs text-pink-100/80">
                      {guide.actionTips.map((tip, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <span className="text-pink-400">•</span>
                          <span>{tip}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Quick AI assistance button */}
                  <div className="pt-2 flex justify-end">
                    <button
                      onClick={() => onOpenAiAssistant(guide.title)}
                      className="text-xs font-bold text-white bg-[#2d1b36] hover:bg-[#3a2245] px-4 py-2.5 rounded-xl border border-white/10 transition flex items-center gap-2 shadow-sm"
                    >
                      <Sparkles className="w-3.5 h-3.5 text-pink-400" /> Perguntar sobre {guide.title}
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
