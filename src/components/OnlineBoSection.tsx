import React, { useState, useMemo } from 'react';
import {
  detectStateBoPortal,
  getAllStatePortalsList,
  NATIONAL_SINESP_PORTAL,
  StateBoPortal,
} from '../data/onlineBoData';
import {
  ShieldAlert,
  ExternalLink,
  MapPin,
  CheckCircle2,
  ChevronDown,
  X,
  Phone,
  Search,
  Sparkles,
  Info,
  ShieldCheck,
} from 'lucide-react';

interface OnlineBoSectionProps {
  locationState?: string | null;
  locationCity?: string | null;
  locationLat?: number | null;
  locationLng?: number | null;
  locationLoading?: boolean;
  className?: string;
  variant?: 'full' | 'compact';
}

export const OnlineBoSection: React.FC<OnlineBoSectionProps> = ({
  locationState,
  locationCity,
  locationLat,
  locationLng,
  locationLoading = false,
  className = '',
  variant = 'full',
}) => {
  const [selectedUfOverride, setSelectedUfOverride] = useState<string | null>(() => {
    try {
      return localStorage.getItem('sos_user_selected_uf');
    } catch {
      return null;
    }
  });

  const [isStateSelectorOpen, setIsStateSelectorOpen] = useState(false);
  const [stateSearchQuery, setStateSearchQuery] = useState('');

  const allPortals = useMemo(() => getAllStatePortalsList(), []);

  // Compute detected portal dynamically based on location or override
  const detectionResult = useMemo(() => {
    return detectStateBoPortal({
      state: selectedUfOverride || locationState,
      city: locationCity,
      lat: locationLat,
      lng: locationLng,
      ignoreSaved: false,
    });
  }, [selectedUfOverride, locationState, locationCity, locationLat, locationLng]);

  const currentPortal: StateBoPortal = detectionResult.portal;

  const handleSelectUf = (uf: string) => {
    setSelectedUfOverride(uf);
    try {
      localStorage.setItem('sos_user_selected_uf', uf);
    } catch {}
    setIsStateSelectorOpen(false);
  };

  const handleResetToCurrentLocation = () => {
    setSelectedUfOverride(null);
    try {
      localStorage.removeItem('sos_user_selected_uf');
    } catch {}
    setIsStateSelectorOpen(false);
  };

  const filteredPortals = useMemo(() => {
    if (!stateSearchQuery.trim()) return allPortals;
    const q = stateSearchQuery.toLowerCase();
    return allPortals.filter(
      (p) =>
        p.stateName.toLowerCase().includes(q) ||
        p.uf.toLowerCase().includes(q) ||
        p.policeName.toLowerCase().includes(q)
    );
  }, [allPortals, stateSearchQuery]);

  // If compact variant (e.g. for Home hub or quick widget)
  if (variant === 'compact') {
    return (
      <div className={`bg-gradient-to-r from-purple-50/70 via-pink-50/40 to-white border border-purple-200 rounded-3xl p-3.5 sm:p-4 shadow-xs space-y-2.5 ${className}`}>
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="text-[10px] font-black uppercase tracking-wider bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded-full border border-emerald-200 flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
              B.O. Online 24h Oficial
            </span>
            <span className="text-[10px] font-bold text-purple-800 bg-purple-100/70 px-2 py-0.5 rounded-full border border-purple-200 flex items-center gap-1">
              <MapPin className="w-3 h-3" />
              {currentPortal.uf} — {locationCity || currentPortal.stateName}
            </span>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5 pt-0.5">
          <div className="space-y-0.5">
            <h4 className="text-xs font-black text-slate-900 leading-snug">
              {currentPortal.policeName}
            </h4>
            <p className="text-[11px] text-slate-600">
              {currentPortal.hasUrgentProtectiveMeasure
                ? 'Boletim de ocorrência e pedido de Medida Protetiva de Urgência digital.'
                : 'Registro oficial de violência doméstica pela internet com despacho imediato.'}
            </p>
          </div>

          <a
            href={currentPortal.url}
            target="_blank"
            rel="noopener noreferrer"
            className="bg-[#831843] hover:bg-[#701a75] text-white font-bold text-xs px-4 py-2.5 rounded-2xl flex items-center justify-center gap-1.5 shadow-xs transition active:scale-95 shrink-0 touch-manipulation min-h-[44px]"
          >
            <span>Abrir B.O. ({currentPortal.uf})</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`bg-gradient-to-br from-white via-pink-50/20 to-purple-50/30 border border-purple-200/80 rounded-3xl p-4 sm:p-5 shadow-xs space-y-3.5 relative overflow-hidden ${className}`}
    >
      {/* Decorative accent background pill */}
      <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-bl from-purple-200/20 to-transparent rounded-bl-full pointer-events-none" />

      {/* Top Header & State Location Banner */}
      <div className="flex items-start justify-between gap-2">
        <div className="space-y-1 flex-1">
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="text-[10px] font-black uppercase tracking-wider bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded-full border border-emerald-200 flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
              Atendimento Digital 24h Oficial
            </span>

            {/* Current State detection badge */}
            <div className="inline-flex items-center gap-1 bg-[#701a75]/10 text-[#701a75] text-[10px] font-extrabold px-2.5 py-0.5 rounded-full border border-[#701a75]/20">
              <MapPin className="w-3 h-3 text-[#701a75] shrink-0" />
              <span>
                {selectedUfOverride
                  ? `Estado Selecionado: ${currentPortal.stateName} (${currentPortal.uf})`
                  : locationCity
                  ? `Sua Localização GPS: ${locationCity} (${currentPortal.uf})`
                  : `Localização Automática: ${currentPortal.stateName} (${currentPortal.uf})`}
              </span>
            </div>

            {locationLoading && !selectedUfOverride && (
              <span className="text-[10px] text-slate-400 italic">
                (refinando GPS...)
              </span>
            )}
          </div>

          <h3 className="text-sm sm:text-base font-black text-slate-900 leading-snug pt-0.5">
            {currentPortal.portalName}
          </h3>

          <p className="text-xs text-slate-600 leading-relaxed max-w-xl">
            {currentPortal.description}
          </p>
        </div>
      </div>

      {/* Protective Measure Feature Notice */}
      {currentPortal.hasUrgentProtectiveMeasure && (
        <div className="bg-pink-50/80 border border-pink-200/80 rounded-2xl p-2.5 sm:p-3 flex items-start gap-2.5 text-xs text-pink-950">
          <Sparkles className="w-4 h-4 text-[#be185d] shrink-0 mt-0.5" />
          <div className="leading-snug">
            <span className="font-extrabold text-[#831843]">
              Medida Protetiva de Urgência Disponível Online:{' '}
            </span>
            <span>
              {currentPortal.protectiveMeasureNotes} Você pode formalizar a denúncia e requerer proteção policial/judicial sem comparecer presencialmente à delegacia.
            </span>
          </div>
        </div>
      )}

      {/* Action Buttons: Direct BO link + Call 180 */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 pt-1">
        <a
          href={currentPortal.url}
          target="_blank"
          rel="noopener noreferrer"
          className="bg-[#701a75] hover:bg-[#58135c] text-white font-bold text-xs sm:text-sm px-5 py-3 rounded-2xl flex items-center justify-center gap-2 shadow-sm transition active:scale-95 touch-manipulation min-h-[44px] flex-1 text-center"
        >
          <ShieldAlert className="w-4 h-4 shrink-0" />
          <span>Abrir B.O. Online — {currentPortal.stateName} ({currentPortal.uf})</span>
          <ExternalLink className="w-4 h-4 shrink-0" />
        </a>

        <a
          href="tel:180"
          className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs px-4 py-3 rounded-2xl flex items-center justify-center gap-1.5 transition active:scale-95 touch-manipulation min-h-[44px] shrink-0"
          title="Central de Atendimento à Mulher (Governo Federal)"
        >
          <Phone className="w-3.5 h-3.5 text-[#701a75]" />
          <span>Ligar 180</span>
        </a>
      </div>

      {/* Discreet State Override Link */}
      <div className="flex items-center justify-between text-[11px] text-slate-500 pt-1 border-t border-purple-100/70 flex-wrap gap-2">
        <div className="flex items-center gap-1.5">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
          <span>Válido em todo o território de {currentPortal.stateName} perante o Poder Judiciário.</span>
        </div>

        <button
          type="button"
          onClick={() => setIsStateSelectorOpen(true)}
          className="text-slate-400 hover:text-[#701a75] underline text-[10px]"
        >
          Não está em {currentPortal.uf}? Mudar estado manualmente
        </button>
      </div>

      {/* STATE SELECTOR MODAL */}
      {isStateSelectorOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150">
          <div className="bg-white rounded-3xl max-w-md w-full max-h-[85vh] flex flex-col shadow-2xl border border-slate-200 overflow-hidden">
            {/* Modal Header */}
            <div className="p-4 border-b border-slate-100 flex items-center justify-between">
              <div>
                <h4 className="font-black text-sm text-slate-900">
                  Selecionar Estado do B.O. Online
                </h4>
                <p className="text-xs text-slate-500">
                  O aplicativo direciona para a Polícia Civil oficial do estado escolhido.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsStateSelectorOpen(false)}
                className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-600 transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Search Input */}
            <div className="p-3 border-b border-slate-100 bg-slate-50">
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                <input
                  type="text"
                  value={stateSearchQuery}
                  onChange={(e) => setStateSearchQuery(e.target.value)}
                  placeholder="Buscar estado (ex: Rio de Janeiro, Minas, Bahia...)"
                  className="w-full bg-white border border-slate-200 rounded-xl pl-9 pr-3 py-2 text-xs focus:outline-none focus:border-[#701a75]"
                  autoFocus
                />
              </div>

              {selectedUfOverride && (
                <button
                  type="button"
                  onClick={handleResetToCurrentLocation}
                  className="mt-2 text-[11px] font-bold text-[#701a75] hover:underline flex items-center gap-1"
                >
                  <MapPin className="w-3 h-3" />
                  <span>Restaurar para a minha localização GPS automática</span>
                </button>
              )}
            </div>

            {/* List of 27 States */}
            <div className="overflow-y-auto flex-1 p-2 space-y-1 divide-y divide-slate-50">
              {filteredPortals.map((p) => {
                const isSelected = p.uf === currentPortal.uf;
                return (
                  <button
                    key={p.uf}
                    type="button"
                    onClick={() => handleSelectUf(p.uf)}
                    className={`w-full text-left p-2.5 rounded-xl flex items-center justify-between transition ${
                      isSelected
                        ? 'bg-purple-50 text-[#701a75] font-bold border border-purple-200'
                        : 'hover:bg-slate-50 text-slate-800'
                    }`}
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="w-7 text-center font-black text-xs px-1 py-0.5 rounded bg-slate-200/70 text-slate-700">
                          {p.uf}
                        </span>
                        <span className="text-xs font-bold">{p.stateName}</span>
                        {p.hasUrgentProtectiveMeasure && (
                          <span className="text-[9px] font-bold text-pink-700 bg-pink-100 px-1.5 py-0.2 rounded-full">
                            Medida Protetiva Online
                          </span>
                        )}
                      </div>
                      <p className="text-[10px] text-slate-400 pl-9">
                        {p.policeName}
                      </p>
                    </div>

                    {isSelected && (
                      <CheckCircle2 className="w-4 h-4 text-[#701a75] shrink-0 ml-2" />
                    )}
                  </button>
                );
              })}

              {filteredPortals.length === 0 && (
                <div className="text-center py-6 text-xs text-slate-400">
                  Nenhum estado encontrado para &ldquo;{stateSearchQuery}&rdquo;.
                </div>
              )}
            </div>

            {/* Federal Portal option */}
            <div className="p-3 border-t border-slate-100 bg-slate-50 flex items-center justify-between">
              <span className="text-[11px] text-slate-500">
                Qualquer outro estado ou questão federal:
              </span>
              <a
                href={NATIONAL_SINESP_PORTAL.url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[11px] font-bold text-[#701a75] hover:underline flex items-center gap-1"
              >
                <span>Sinesp Cidadão Federal</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
