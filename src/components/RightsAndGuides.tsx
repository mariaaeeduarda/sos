import React, { useState } from 'react';
import { LEGAL_GUIDES_DATA } from '../data/supportData';
import {
  BookOpen,
  ShieldCheck,
  HelpCircle,
  ChevronDown,
  ChevronUp,
  CheckCircle2,
  AlertOctagon,
  Phone,
  Sparkles
} from 'lucide-react';

interface RightsAndGuidesProps {
  onOpenAi: (topic?: string) => void;
}

export const RightsAndGuides: React.FC<RightsAndGuidesProps> = ({ onOpenAi }) => {
  const [expandedId, setExpandedId] = useState<string | null>('medida-protetiva');

  const toggleExpand = (id: string) => {
    setExpandedId(expandedId === id ? null : id);
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div>
        <h2 className="text-xl font-black text-slate-900 flex items-center gap-2">
          <BookOpen className="w-6 h-6 text-[#701a75]" />
          <span>Direitos & Lei Maria da Penha</span>
        </h2>
        <p className="text-xs text-slate-500 mt-0.5">
          Informações jurídicas essenciais, medidas protetivas e segurança.
        </p>
      </div>

      {/* AI Ask Banner */}
      <div
        onClick={() => onOpenAi('Quais são meus direitos segundo a Lei Maria da Penha?')}
        className="bg-gradient-to-r from-purple-900 via-[#701a75] to-pink-800 text-white rounded-3xl p-4 shadow-md flex items-center justify-between cursor-pointer hover:opacity-95 transition"
      >
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-white/20 flex items-center justify-center">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <h4 className="font-bold text-xs">Dúvida Jurídica Específica?</h4>
            <p className="text-[11px] text-pink-200">Consulte nossa IA jurídica confidencial</p>
          </div>
        </div>
        <span className="text-xs font-bold bg-white text-[#701a75] px-3 py-1.5 rounded-xl">
          Perguntar
        </span>
      </div>

      {/* Guides List */}
      <div className="space-y-3">
        {LEGAL_GUIDES_DATA.map((guide) => {
          const isExpanded = expandedId === guide.id;
          return (
            <div
              key={guide.id}
              className="bg-white rounded-3xl border border-slate-200/80 shadow-xs overflow-hidden transition"
            >
              <button
                onClick={() => toggleExpand(guide.id)}
                className="w-full p-4 flex items-center justify-between text-left hover:bg-slate-50 transition"
              >
                <div className="space-y-1 pr-2">
                  <span className="text-[10px] font-extrabold uppercase text-[#701a75] bg-pink-50 px-2.5 py-0.5 rounded-full border border-pink-200">
                    {guide.badge}
                  </span>
                  <h3 className="font-extrabold text-sm text-slate-900 leading-tight">
                    {guide.title}
                  </h3>
                  <p className="text-xs text-slate-500 line-clamp-1">{guide.summary}</p>
                </div>
                <div className="p-2 text-slate-400">
                  {isExpanded ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                </div>
              </button>

              {isExpanded && (
                <div className="p-4 pt-0 border-t border-slate-100 space-y-3 text-xs text-slate-700 bg-slate-50/50">
                  <div className="space-y-2">
                    <h4 className="font-bold text-slate-900 uppercase tracking-wider text-[10px]">
                      Pontos Importantes:
                    </h4>
                    <ul className="space-y-1.5">
                      {guide.details.map((detail, idx) => (
                        <li key={idx} className="flex items-start gap-2 leading-relaxed">
                          <CheckCircle2 className="w-3.5 h-3.5 text-[#701a75] shrink-0 mt-0.5" />
                          <span>{detail}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {guide.actionTips && guide.actionTips.length > 0 && (
                    <div className="bg-pink-50/80 border border-pink-200 rounded-2xl p-3 space-y-1.5">
                      <h5 className="font-bold text-xs text-[#831843] flex items-center gap-1.5">
                        <AlertOctagon className="w-3.5 h-3.5" />
                        <span>Recomendações Práticas:</span>
                      </h5>
                      <ul className="space-y-1 text-slate-800">
                        {guide.actionTips.map((tip, idx) => (
                          <li key={idx} className="flex items-start gap-1.5 leading-relaxed">
                            <span className="font-bold text-[#831843]">•</span>
                            <span>{tip}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  <div className="pt-1 flex justify-end">
                    <button
                      onClick={() => onOpenAi(`Explique mais sobre: ${guide.title}`)}
                      className="text-[#701a75] font-bold text-xs hover:underline flex items-center gap-1"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>Fazer perguntas sobre este tema</span>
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
