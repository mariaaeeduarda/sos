import React, { useState, useMemo } from 'react';
import {
  detectStateBoPortal,
  getAllStatePortalsList,
  openOfficialStateBoPortal,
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
  ShieldCheck,
  AlertTriangle,
} from 'lucide-react';

interface OnlineBoSectionProps {
  locationState?: string | null;
  locationCity?: string | null;
  locationLat?: number | null;
  locationLng?: number | null;
  locationLoading?: boolean;
  locationDenied?: boolean;
  onRequestLocation?: () => void;
  className?: string;
  variant?: 'full' | 'compact';
}

export const OnlineBoSection: React.FC<OnlineBoSectionProps> = ({
  locationState,
  locationCity,
  locationLat,
  locationLng,
  locationLoading = false,
  locationDenied = false,
  onRequestLocation,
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

  // Determine if valid location or user state override is active
  const isLocationAvailable = Boolean(
    selectedUfOverride ||
    (!locationDenied && detectionResult.detectedBy !== 'fallback' && (locationState || (locationLat && locationLng)))
  );

  const handleSelectUf = (uf: string, e?: React.MouseEvent) => {
    setSelectedUfOverride(uf);
    try {
      localStorage.setItem('sos_user_selected_uf', uf);
    } catch {}
    setIsStateSelectorOpen(false);

    // Requirement: "Ao selecionar o estado, abrir DIRETAMENTE o portal oficial daquele estado."
    const selectedPortal = allPortals.find((p) => p.uf === uf) || currentPortal;
    openOfficialStateBoPortal(selectedPortal, e);
  };

  const handleResetToCurrentLocation = () => {
    setSelectedUfOverride(null);
    try {
      localStorage.removeItem('sos_user_selected_uf');
    } catch {}
    setIsStateSelectorOpen(false);
    if (onRequestLocation) {
      onRequestLocation();
    }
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

  const handleOpenPortal = (e?: React.MouseEvent) => {
    // If location is NOT available, open the "Selecione seu estado" list directly
    if (!isLocationAvailable) {
      if (e) e.preventDefault();
      setIsStateSelectorOpen(true);
      return;
    }
    // If location is available, open the official portal directly
    openOfficialStateBoPortal(currentPortal, e);
  };

  // If compact variant (e.g. for Home hub or quick widget)
  if (variant === 'compact') {
    return (
      <div
        className={`bg-gradient-to-r from-purple-50/70 via-pink-50/40 to-white border border-purple-200 rounded-3xl p-3.5 sm:p-4 shadow-xs space-y-2.5 ${className}`}
      >
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="text-[10px] font-black uppercase tracking-wider bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded-full border border-emerald-200 flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
              B.O. Online 24h Oficial
            </span>
            {isLocationAvailable ? (
              <span className="text-[10px] font-bold text-purple-800 bg-purple-100/70 px-2 py-0.5 rounded-full border border-purple-200 flex items-center gap-1">
                <MapPin className="w-3 h-3" />
                {currentPortal.uf} — {locationCity || currentPortal.stateName}
              </span>
            ) : (
              <button
                type="button"
                onClick={() => setIsStateSelectorOpen(true)}
                className="text-[10px] font-bold text-amber-800 bg-amber-100/80 px-2 py-0.5 rounded-full border border-amber-300 flex items-center gap-1 hover:bg-amber-200 transition cursor-pointer"
              >
                <MapPin className="w-3 h-3 text-amber-600" />
                {locationDenied ? 'Localização desativada • Escolha seu estado' : 'Selecione seu estado'}
              </button>
            )}
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5 pt-0.5">
          <div className="space-y-0.5">
            <h4 className="text-xs font-black text-slate-900 leading-snug">
              {isLocationAvailable ? currentPortal.policeName : 'Boletim de Ocorrência Online 24h'}
            </h4>
            <p className="text-[11px] text-slate-600">
              {isLocationAvailable
                ? currentPortal.hasUrgentProtectiveMeasure
                  ? 'Boletim de ocorrência e pedido de Medida Protetiva de Urgência digital.'
                  : 'Registro oficial de violência doméstica pela internet com encaminhamento imediato.'
                : 'Toque para selecionar seu estado e abrir diretamente a Polícia Civil oficial.'}
            </p>
          </div>

          <button
            type="button"
            onClick={handleOpenPortal}
            id="bo-online-compact-btn"
            className="bg-[#831843] hover:bg-[#701a75] text-white font-bold text-xs px-4 py-2.5 rounded-2xl flex items-center justify-center gap-1.5 shadow-xs transition active:scale-95 shrink-0 touch-manipulation min-h-[44px]"
          >
            <span>
              {isLocationAvailable
                ? `Abrir B.O. (${currentPortal.uf})`
                : 'B.O. Online — Selecionar Estado'}
            </span>
            <ExternalLink className="w-3.5 h-3.5" />
          </button>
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
                  : isLocationAvailable && locationCity
                  ? `Sua Localização GPS: ${locationCity} (${currentPortal.uf})`
                  : isLocationAvailable
                  ? `Localização Automática: ${currentPortal.stateName} (${currentPortal.uf})`
                  : 'Estado não detectado • Selecione seu estado'}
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

      {/* Location Denied or Unavailable Banner */}
      {locationDenied && !selectedUfOverride && (
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-3 flex items-start gap-2.5 text-xs text-amber-900">
          <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
          <div className="flex-1 leading-snug space-y-1.5">
            <p className="font-bold">
              A localização é necessária para direcioná-la automaticamente ao portal correto da Polícia Civil.
            </p>
            <p className="text-amber-800 text-[11px]">
              Como a localização não está autorizada no navegador, selecione seu estado para abrir o sistema correspondente:
            </p>
            <button
              type="button"
              onClick={() => setIsStateSelectorOpen(true)}
              className="bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs px-3 py-1.5 rounded-xl inline-flex items-center gap-1 transition active:scale-95 touch-manipulation"
            >
              <span>Escolher Meu Estado ({currentPortal.uf})</span>
              <ChevronDown className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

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
        <button
          type="button"
          onClick={handleOpenPortal}
          id="bo-online-full-btn"
          className="bg-[#701a75] hover:bg-[#58135c] text-white font-bold text-xs sm:text-sm px-5 py-3 rounded-2xl flex items-center justify-center gap-2 shadow-sm transition active:scale-95 touch-manipulation min-h-[44px] flex-1 text-center"
        >
          <ShieldAlert className="w-4 h-4 shrink-0" />
          <span>
            {isLocationAvailable
              ? `Abrir B.O. Online — ${currentPortal.stateName} (${currentPortal.uf})`
              : 'Abrir B.O. Online — Selecione seu estado'}
          </span>
          <ExternalLink className="w-4 h-4 shrink-0" />
        </button>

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
          className="text-slate-500 hover:text-[#701a75] underline text-[10px] font-semibold"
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
                <h4 className="font-black text-sm sm:text-base text-slate-900">
                  Selecione seu estado
                </h4>
                <p className="text-xs text-slate-500">
                  Toque no seu estado para abrir diretamente o portal oficial de B.O. Online:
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
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={stateSearchQuery}
                  onChange={(e) => setStateSearchQuery(e.target.value)}
                  placeholder="Buscar estado ou sigla (ex: MG, SP, Bahia)..."
                  className="w-full bg-white border border-slate-200 rounded-xl pl-9 pr-3 py-2 text-xs text-slate-800 placeholder-slate-400 focus:outline-hidden focus:border-[#701a75]"
                  autoFocus
                />
              </div>
            </div>

            {/* Reset to GPS Option if override is active */}
            {selectedUfOverride && (
              <div className="p-2.5 bg-purple-50 border-b border-purple-100 flex items-center justify-between px-4">
                <span className="text-xs text-[#701a75] font-semibold">
                  Estado personalizado: <strong>{selectedUfOverride}</strong>
                </span>
                <button
                  type="button"
                  onClick={handleResetToCurrentLocation}
                  className="text-xs font-bold text-[#701a75] hover:underline"
                >
                  Usar Localização GPS
                </button>
              </div>
            )}

            {/* Portals List */}
            <div className="overflow-y-auto p-2 divide-y divide-slate-100 flex-1">
              {filteredPortals.map((p) => {
                const isSelected = p.uf === currentPortal.uf;
                return (
                  <button
                    key={p.uf}
                    type="button"
                    onClick={(e) => handleSelectUf(p.uf, e)}
                    className={`w-full text-left p-3 rounded-2xl flex items-center justify-between transition active:scale-98 ${
                      isSelected
                        ? 'bg-purple-100/70 border border-purple-300'
                        : 'hover:bg-slate-50 border border-transparent'
                    }`}
                  >
                    <div className="space-y-0.5 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="w-8 h-8 rounded-xl bg-[#701a75] text-white font-black text-xs flex items-center justify-center shrink-0">
                          {p.uf}
                        </span>
                        <span className="font-black text-xs sm:text-sm text-slate-900">
                          {p.stateName} — {p.uf}
                        </span>
                        {p.hasUrgentProtectiveMeasure && (
                          <span className="text-[9px] font-bold text-pink-700 bg-pink-100 px-1.5 py-0.5 rounded-full">
                            Medida Protetiva Online
                          </span>
                        )}
                      </div>
                      <p className="text-[10px] text-slate-500 pl-10">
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

            {/* Modal Footer */}
            <div className="p-3 border-t border-slate-100 bg-slate-50 flex justify-end">
              <button
                type="button"
                onClick={() => setIsStateSelectorOpen(false)}
                className="text-xs font-bold text-slate-600 hover:text-slate-900 px-4 py-2"
              >
                Fechar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
