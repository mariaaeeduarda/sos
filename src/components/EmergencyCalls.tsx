import React from 'react';
import { Phone, Shield, AlertTriangle, Flame, ShieldAlert } from 'lucide-react';

export const EmergencyCalls: React.FC = () => {
  const numbers = [
    { title: 'Polícia Militar', number: '190', desc: 'Risco iminente, agressão física', bg: 'bg-blue-900', text: 'text-white' },
    { title: 'Central da Mulher', number: '180', desc: 'Orientação, acolhimento e denúncias', bg: 'bg-[#701a75]', text: 'text-white' },
    { title: 'SAMU', number: '192', desc: 'Emergência médica e ferimentos', bg: 'bg-red-700', text: 'text-white' },
    { title: 'Bombeiros', number: '193', desc: 'Resgate e primeiros socorros', bg: 'bg-amber-700', text: 'text-white' },
    { title: 'Defensoria Pública', number: '129', desc: 'Assistência jurídica gratuita', bg: 'bg-emerald-800', text: 'text-white' },
    { title: 'Disque 100', number: '100', desc: 'Direitos humanos e violações', bg: 'bg-slate-800', text: 'text-white' },
  ];

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wide flex items-center gap-1.5">
          <Phone className="w-4 h-4 text-[#701a75]" />
          <span>Telefones Úteis e de Emergência</span>
        </h3>
      </div>

      <div className="grid grid-cols-1 xs:grid-cols-2 gap-2">
        {numbers.map((item) => (
          <a
            key={item.number}
            href={`tel:${item.number}`}
            className={`${item.bg} ${item.text} p-3.5 rounded-2xl flex items-center justify-between shadow-xs hover:opacity-95 transition active:scale-95`}
          >
            <div>
              <div className="font-bold text-xs">{item.title}</div>
              <div className="text-[10px] opacity-80 mt-0.5">{item.desc}</div>
            </div>
            <div className="text-xl font-black ml-2 px-2 py-1 bg-white/15 rounded-xl">
              {item.number}
            </div>
          </a>
        ))}
      </div>
    </div>
  );
};
