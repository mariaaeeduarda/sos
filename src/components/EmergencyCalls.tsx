import React from 'react';
import { Phone, MessageCircle, Building2, Shield, ExternalLink } from 'lucide-react';
import { OFFICIAL_NUMBERS } from '../data/supportData';

interface EmergencyCallsProps {
  onSelectCategory?: (category: string) => void;
  onOpenGuides?: () => void;
}

export const EmergencyCalls: React.FC<EmergencyCallsProps> = () => {
  const openLocationOnMaps = (category: string) => {
    const query = category === 'DEAM' 
      ? 'Delegacia da Mulher DEAM mais próxima' 
      : 'CRAM CREAS Centro de Referência da Mulher mais próximo';
    window.open(`https://www.google.com/maps/search/${encodeURIComponent(query)}`, '_blank');
  };

  return (
    <div className="space-y-3.5">
      <div className="flex items-center justify-between">
        <h3 className="font-bold text-base text-slate-900 flex items-center gap-2">
          <Phone className="w-4 h-4 text-[#701a75]" />
          <span>Telefones de Emergência</span>
        </h3>
        <span className="text-[11px] font-semibold text-[#831843] bg-[#fce7f3] px-2.5 py-0.5 rounded-full border border-pink-200">
          Ligação Gratuita
        </span>
      </div>

      {/* Main Grid for Emergency Contacts */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        {OFFICIAL_NUMBERS.map((item) => (
          <div
            key={item.id}
            className={`rounded-3xl p-5 border transition-all flex flex-col justify-between shadow-xs ${
              item.urgent
                ? 'bg-white border-rose-200 hover:border-rose-300'
                : 'bg-white border-slate-200/80 hover:border-slate-300'
            }`}
          >
            <div>
              <div className="flex justify-between items-start mb-2">
                <div>
                  <span className={`text-[10px] font-bold tracking-wide uppercase px-2.5 py-0.5 rounded-full ${
                    item.urgent 
                      ? 'bg-rose-50 text-rose-700 border border-rose-200' 
                      : 'bg-slate-100 text-slate-700 border border-slate-200'
                  }`}>
                    {item.badge}
                  </span>
                  <h4 className="font-bold text-sm text-slate-900 mt-2">{item.title}</h4>
                  <p className="text-xs text-slate-500 mt-0.5">{item.subtitle}</p>
                </div>
                <div className="text-right pl-2">
                  <span className="text-2xl font-black text-[#701a75] font-mono tracking-tight">
                    {item.number}
                  </span>
                </div>
              </div>

              <p className="text-xs text-slate-600 mb-4 leading-relaxed">
                {item.description}
              </p>
            </div>

            {/* Action Buttons */}
            <div className="flex items-center gap-2 pt-3 border-t border-slate-100">
              {item.number !== 'DEAM' && item.number !== 'CRAM / CREAS' ? (
                <a
                  href={`tel:${item.number}`}
                  className={`flex-1 flex items-center justify-center gap-2 py-2.5 px-3 rounded-2xl font-bold text-xs text-white transition ${
                    item.urgent 
                      ? 'bg-rose-600 hover:bg-rose-700 shadow-xs' 
                      : 'bg-slate-800 hover:bg-slate-900 text-white'
                  }`}
                >
                  <Phone className="w-3.5 h-3.5" /> Ligar para {item.number}
                </a>
              ) : (
                <button
                  onClick={() => openLocationOnMaps(item.id === 'deam' ? 'DEAM' : 'CRAM')}
                  className="flex-1 flex items-center justify-center gap-2 py-2.5 px-3 bg-[#fce7f3] hover:bg-pink-200 text-[#831843] border border-pink-200 rounded-2xl font-bold text-xs transition"
                >
                  <Building2 className="w-3.5 h-3.5" /> Ver {item.number} no Mapa
                </button>
              )}

              {/* WhatsApp button if available */}
              {item.whatsapp && (
                <a
                  href={`https://wa.me/${item.whatsapp}?text=${encodeURIComponent('Preciso de atendimento e informações sobre meus direitos.')}`}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center justify-center gap-1.5 py-2.5 px-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-2xl font-semibold text-xs transition shadow-xs"
                  title="WhatsApp 180"
                >
                  <MessageCircle className="w-3.5 h-3.5" /> WhatsApp
                </a>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Direct Callout for DEAM */}
      <div className="bg-white rounded-3xl p-5 flex flex-col sm:flex-row items-center justify-between gap-3.5 border border-slate-200/80 shadow-xs">
        <div className="flex items-center gap-3 text-center sm:text-left">
          <div className="p-3 bg-[#fce7f3] text-[#701a75] rounded-2xl border border-pink-200 shrink-0">
            <Shield className="w-5 h-5" />
          </div>
          <div>
            <h4 className="font-bold text-sm text-slate-900">Delegacia da Mulher (DEAM) & Batalhão da PM</h4>
            <p className="text-xs text-slate-500 mt-0.5">Endereços, telefones e plantão 24h para acolhimento.</p>
          </div>
        </div>
        <button
          onClick={() => openLocationOnMaps('DEAM')}
          className="w-full sm:w-auto bg-slate-900 hover:bg-slate-800 text-white font-medium py-2.5 px-4 rounded-2xl text-xs whitespace-nowrap transition flex items-center justify-center gap-1.5"
        >
          <span>Buscar no Google Maps</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};
