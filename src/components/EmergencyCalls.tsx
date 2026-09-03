import React from 'react';
import { Phone, Shield, AlertTriangle, Flame, ShieldAlert, HeartPulse, Scale, LifeBuoy } from 'lucide-react';

export const EmergencyCalls: React.FC = () => {
  const numbers = [
    {
      title: 'Polícia Militar (190)',
      number: '190',
      desc: 'Emergência imediata, flagrante ou agressão física',
      badgeColor: 'bg-blue-50 text-blue-700 border-blue-200',
      btnColor: 'bg-blue-700 hover:bg-blue-800 text-white',
      icon: Shield,
    },
    {
      title: 'Central da Mulher (180)',
      number: '180',
      desc: 'Orientação, denúncia anônima e apoio psicológico',
      badgeColor: 'bg-purple-50 text-[#701a75] border-purple-200',
      btnColor: 'bg-[#701a75] hover:bg-[#58135c] text-white',
      icon: ShieldAlert,
    },
    {
      title: 'SAMU (192)',
      number: '192',
      desc: 'Socorro médico de urgência e ambulância',
      badgeColor: 'bg-red-50 text-red-700 border-red-200',
      btnColor: 'bg-red-600 hover:bg-red-700 text-white',
      icon: HeartPulse,
    },
    {
      title: 'Bombeiros (193)',
      number: '193',
      desc: 'Resgate, acidentes e primeiros socorros',
      badgeColor: 'bg-amber-50 text-amber-800 border-amber-200',
      btnColor: 'bg-amber-600 hover:bg-amber-700 text-white',
      icon: Flame,
    },
    {
      title: 'Defensoria Pública (129)',
      number: '129',
      desc: 'Orientação jurídica gratuita e medidas protetivas',
      badgeColor: 'bg-emerald-50 text-emerald-700 border-emerald-200',
      btnColor: 'bg-emerald-700 hover:bg-emerald-800 text-white',
      icon: Scale,
    },
    {
      title: 'Disque Direitos Humanos (100)',
      number: '100',
      desc: 'Violações graves de direitos e vulnerabilidade',
      badgeColor: 'bg-slate-100 text-slate-700 border-slate-200',
      btnColor: 'bg-slate-800 hover:bg-slate-900 text-white',
      icon: LifeBuoy,
    },
  ];

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="text-xs font-black text-slate-800 uppercase tracking-wide flex items-center gap-1.5">
          <Phone className="w-4 h-4 text-[#701a75]" />
          <span>Telefones Oficiais de Emergência</span>
        </h3>
        <span className="text-[10px] text-slate-500 font-bold">Discagem Gratuita</span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        {numbers.map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.number}
              className="bg-white rounded-2xl p-3.5 border border-slate-200/80 shadow-2xs flex items-center justify-between gap-3 hover:border-slate-300 transition"
            >
              <div className="min-w-0 flex-1 space-y-0.5">
                <div className="flex items-center gap-1.5">
                  <Icon className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                  <span className="font-extrabold text-xs text-slate-900 truncate">
                    {item.title}
                  </span>
                </div>
                <p className="text-[10px] text-slate-500 line-clamp-1">{item.desc}</p>
              </div>

              <a
                href={`tel:${item.number}`}
                className={`${item.btnColor} font-black text-xs px-3.5 py-2 rounded-xl flex items-center justify-center gap-1.5 shadow-2xs transition active:scale-95 touch-manipulation shrink-0 min-h-[38px]`}
                title={`Ligar para ${item.number}`}
              >
                <Phone className="w-3 h-3" />
                <span>{item.number}</span>
              </a>
            </div>
          );
        })}
      </div>
    </div>
  );
};

