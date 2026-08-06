import React from 'react';
import { Phone, MessageCircle, Shield, HeartHandshake, FileText, AlertCircle, Building2 } from 'lucide-react';
import { OFFICIAL_NUMBERS } from '../data/supportData';

interface EmergencyCallsProps {
  onSelectCategory?: (category: string) => void;
  onOpenGuides?: () => void;
}

export const EmergencyCalls: React.FC<EmergencyCallsProps> = ({ onSelectCategory, onOpenGuides }) => {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="font-bold text-lg text-white flex items-center gap-2">
          <Phone className="w-5 h-5 text-pink-400" />
          <span>Telefones & Canais de Emergência (1-Clique)</span>
        </h3>
        <span className="text-xs font-semibold text-pink-300 bg-pink-500/10 px-3 py-1 rounded-full border border-pink-500/20">
          Ligação Gratuita
        </span>
      </div>

      {/* Main Grid for Emergency Contacts */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {OFFICIAL_NUMBERS.map((item) => (
          <div
            key={item.id}
            className={`rounded-3xl p-5 border transition-all shadow-xl flex flex-col justify-between ${
              item.urgent
                ? 'bg-gradient-to-br from-[#2d1b36] via-[#381a3e] to-[#2d1b36] border-rose-500/30 hover:border-rose-500/50'
                : 'bg-[#2d1b36] hover:bg-[#3a2245] border-white/5'
            }`}
          >
            <div>
              <div className="flex justify-between items-start mb-2.5">
                <div>
                  <span className={`text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full ${
                    item.urgent 
                      ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30' 
                      : 'bg-pink-500/20 text-pink-300 border border-pink-500/30'
                  }`}>
                    {item.badge}
                  </span>
                  <h4 className="font-bold text-base text-white mt-1.5">{item.title}</h4>
                  <p className="text-xs text-pink-200/60 mt-0.5">{item.subtitle}</p>
                </div>
                <div className="text-right">
                  <span className="text-2xl sm:text-3xl font-black text-pink-300 font-mono tracking-tight">
                    {item.number}
                  </span>
                </div>
              </div>

              <p className="text-xs text-pink-200/70 mb-4 leading-relaxed">
                {item.description}
              </p>
            </div>

            {/* Action Buttons */}
            <div className="flex items-center gap-2 mt-2 pt-3 border-t border-white/5">
              {/* If it's standard telephone number */}
              {item.number !== 'DEAM' && item.number !== 'CRAM / CREAS' ? (
                <a
                  href={`tel:${item.number}`}
                  className={`flex-1 flex items-center justify-center gap-2 py-2.5 px-3 rounded-2xl font-bold text-xs text-white transition shadow-md ${
                    item.urgent 
                      ? 'bg-gradient-to-r from-rose-600 to-pink-600 hover:from-rose-500 hover:to-pink-500' 
                      : 'bg-gradient-to-r from-pink-500 to-purple-600 hover:from-pink-600 hover:to-purple-700'
                  }`}
                >
                  <Phone className="w-3.5 h-3.5" /> Ligar para {item.number}
                </a>
              ) : (
                <button
                  onClick={() => onSelectCategory && onSelectCategory(item.id === 'deam' ? 'DEAM' : 'CRAM')}
                  className="flex-1 flex items-center justify-center gap-2 py-2.5 px-3 bg-gradient-to-r from-pink-500 to-purple-600 hover:from-pink-600 hover:to-purple-700 text-white rounded-2xl font-bold text-xs transition shadow-md"
                >
                  <Building2 className="w-3.5 h-3.5" /> Encontrar {item.number} Próxima
                </button>
              )}

              {/* Optional WhatsApp button */}
              {item.whatsapp && (
                <a
                  href={`https://wa.me/${item.whatsapp}?text=${encodeURIComponent('Preciso de atendimento e informações sobre meus direitos.')}`}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center justify-center gap-1.5 py-2.5 px-3.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-2xl font-bold text-xs transition shadow-md"
                  title="Atendimento via WhatsApp"
                >
                  <MessageCircle className="w-3.5 h-3.5" /> WhatsApp 180
                </a>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Direct Callout Banner for DEAM & CRAM */}
      <div className="bg-[#2d1b36] text-white rounded-3xl p-5 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-xl border border-white/5">
        <div className="flex items-center gap-3.5 text-center sm:text-left">
          <div className="p-3 bg-pink-500/20 text-pink-400 rounded-2xl border border-pink-500/30 flex-shrink-0">
            <Shield className="w-6 h-6" />
          </div>
          <div>
            <h4 className="font-bold text-sm text-white">Delegacia da Mulher (DEAM) & CRAM de Nova Serrana</h4>
            <p className="text-xs text-pink-200/60 mt-0.5">Encontre endereço, horários e plantão do 60º Batalhão da PM e Polícia Civil.</p>
          </div>
        </div>
        <button
          onClick={() => onSelectCategory && onSelectCategory('DEAM')}
          className="w-full sm:w-auto bg-gradient-to-r from-pink-500 to-purple-600 hover:from-pink-600 hover:to-purple-700 text-white font-bold py-2.5 px-5 rounded-2xl text-xs whitespace-nowrap transition shadow-lg"
        >
          Ver Unidades no Mapa
        </button>
      </div>
    </div>
  );
};
