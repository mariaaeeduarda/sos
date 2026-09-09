import React, { useState, useMemo, useRef } from 'react';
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
  Loader2,
  Locate,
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
  variant = 'compact',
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
  const [isRedirecting, setIsRedirecting] = useState(false);

  // Anti-duplicate protection refs
  const isOpeningRef = useRef(false);
  const lastActionTimestampRef = useRef(0);

  const allPortals = useMemo(() => getAllStatePortalsList(), []);

  // Compute detected portal dynamically based on location or saved state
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

  /**
   * Safe, debounced, single-action trigger to open the official state portal
   */
  const executeDirectPortalOpen = (portal: StateBoPortal, event?: React.SyntheticEvent) => {
    const now = Date.now();
    // Guard against double click, multiple events, duplicate calls within 2500ms
    if (isOpeningRef.current || now - lastActionTimestampRef.current < 2500) {
      if (event && 'preventDefault' in event && typeof event.preventDefault === 'function') {
        event.preventDefault();
      }
      return;
    }

    isOpeningRef.current = true;
    lastActionTimestampRef.current = now;
    setIsRedirecting(true);

    try {
      openOfficialStateBoPortal(portal, event);
    } finally {
      // Re-enable button after short cooldown to prevent multiple clicks while preserving responsiveness
      setTimeout(() => {
        isOpeningRef.current = false;
        setIsRedirecting(false);
      }, 2500);
    }
  };

  /**
   * Handles user tapping the single B.O. ONLINE button
   */
  const handleBoOnlineClick = (e?: React.MouseEvent) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }

    // Check click debounce lock
    if (isOpeningRef.current || isRedirecting) {
      return;
    }

    // If location is NOT available, open the guidance modal to request location or pick state
    if (!isLocationAvailable) {
      setIsStateSelectorOpen(true);
      return;
    }

    // Direct resolution: open official Civil Police portal for the detected state
    executeDirectPortalOpen(currentPortal, e);
  };

  /**
   * Handles user picking a state in the selector
   */
  const handleSelectUf = (uf: string, e?: React.MouseEvent) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }

    setSelectedUfOverride(uf);
    try {
      localStorage.setItem('sos_user_selected_uf', uf);
    } catch {}
    setIsStateSelectorOpen(false);

    // Requirement: "Depois da seleção, abrir diretamente o canal oficial daquele estado."
    const selectedPortal = allPortals.find((p) => p.uf === uf) || currentPortal;
    executeDirectPortalOpen(selectedPortal, e);
  };

  const handleResetToGpsLocation = () => {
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

  return (
    <div
      id="single-bo-online-container"
      className={`bg-gradient-to-r from-purple-50/70 via-pink-50/40 to-white border border-purple-200/90 rounded-3xl p-4 shadow-xs space-y-3 ${className}`}
    >
      {/* Header Info with Active Official Indicator */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 flex-wrap">
          <span className="text-[10px] font-black uppercase tracking-wider bg-emerald-50 text-emerald-700 px-2.5 py-0.5 rounded-full border border-emerald-200 flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
            Canal Oficial Polícia Civil
          </span>

          {isLocationAvailable ? (
            <span className="text-[10px] font-bold text-purple-800 bg-purple-100/70 px-2 py-0.5 rounded-full border border-purple-200 flex items-center gap-1">
              <MapPin className="w-3 h-3 text-[#701a75]" />
              {currentPortal.uf} — {locationCity || currentPortal.stateName}
            </span>
          ) : (
            <button
              type="button"
              onClick={() => setIsStateSelectorOpen(true)}
              className="text-[10px] font-bold text-amber-800 bg-amber-100/80 px-2.5 py-0.5 rounded-full border border-amber-300 flex items-center gap-1 hover:bg-amber-200 transition cursor-pointer"
            >
              <MapPin className="w-3 h-3 text-amber-600" />
              {locationDenied ? 'Localização desativada • Escolha seu estado' : 'Definir meu estado'}
            </button>
          )}
        </div>

        {isLocationAvailable && (
          <button
            type="button"
            onClick={() => setIsStateSelectorOpen(true)}
            className="text-[10px] text-slate-500 hover:text-[#701a75] font-semibold underline shrink-0"
            title="Alterar estado manualmente se necessário"
          >
            Mudar estado
          </button>
        )}
      </div>

      {/* Description and Single Action Button */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-0.5">
        <div className="space-y-0.5">
          <h4 className="text-xs sm:text-sm font-black text-slate-900 leading-snug">
            {isLocationAvailable ? currentPortal.policeName : 'Boletim de Ocorrência Online 24h'}
          </h4>
          <p className="text-[11px] text-slate-600 leading-relaxed">
            {isLocationAvailable
              ? currentPortal.hasUrgentProtectiveMeasure
                ? 'Boletim de ocorrência e pedido de Medida Protetiva de Urgência 100% digital.'
                : 'Registro oficial de ocorrência pela internet com encaminhamento imediato.'
              : 'Localização necessária para direcionar ao canal oficial da Polícia Civil do seu estado.'}
          </p>
        </div>

        {/* ========================================================================= */}
        {/* ÚNICO BOTÃO B.O. ONLINE DO APLICATIVO COM PROTEÇÃO CONTRA DUPLO CLIQUE    */}
        {/* ========================================================================= */}
        <button
          type="button"
          onClick={handleBoOnlineClick}
          disabled={isRedirecting}
          id="btn-bo-online-unico"
          className={`font-black text-xs sm:text-sm px-5 py-3 rounded-2xl flex items-center justify-center gap-2 shadow-xs transition active:scale-95 shrink-0 touch-manipulation min-h-[46px] ${
            isRedirecting
              ? 'bg-slate-400 text-white cursor-not-allowed'
              : 'bg-[#831843] hover:bg-[#701a75] text-white cursor-pointer'
          }`}
        >
          {isRedirecting ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin shrink-0" />
              <span>Abrindo Portal Oficial...</span>
            </>
          ) : (
            <>
              <ShieldAlert className="w-4 h-4 shrink-0" />
              <span>B.O. ONLINE</span>
              {isLocationAvailable && (
                <span className="text-[10px] font-bold bg-white/20 px-1.5 py-0.5 rounded-md">
                  {currentPortal.uf}
                </span>
              )}
              <ExternalLink className="w-3.5 h-3.5 shrink-0 opacity-80" />
            </>
          )}
        </button>
      </div>

      {/* STATE SELECTOR & LOCATION REQUEST MODAL (WHEN LOCATION IS UNAVAILABLE OR MANUALLY REQUESTED) */}
      {isStateSelectorOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150">
          <div className="bg-white rounded-3xl max-w-md w-full max-h-[85vh] flex flex-col shadow-2xl border border-slate-200 overflow-hidden">
            {/* Modal Header */}
            <div className="p-4 border-b border-slate-100 flex items-center justify-between">
              <div>
                <h4 className="font-black text-sm sm:text-base text-slate-900">
                  Boletim de Ocorrência Online
                </h4>
                <p className="text-xs text-slate-500">
                  Selecione seu estado para abrir diretamente o portal oficial:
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

            {/* Location Notice / GPS Request Action */}
            <div className="p-3.5 bg-purple-50/70 border-b border-purple-100 space-y-2">
              <div className="flex items-start gap-2 text-xs text-purple-950">
                <AlertTriangle className="w-4 h-4 text-[#701a75] shrink-0 mt-0.5" />
                <p className="text-[11px] leading-tight">
                  A localização é necessária para abrir automaticamente a Delegacia Virtual correta. Caso o GPS esteja desativado, toque no seu estado abaixo:
                </p>
              </div>

              {onRequestLocation && (
                <button
                  type="button"
                  onClick={() => {
                    onRequestLocation();
                    setIsStateSelectorOpen(false);
                  }}
                  className="w-full bg-white hover:bg-purple-100 text-[#701a75] border border-purple-200 font-bold text-xs py-2 px-3 rounded-xl flex items-center justify-center gap-1.5 transition active:scale-95"
                >
                  <Locate className="w-3.5 h-3.5" />
                  <span>Autorizar / Atualizar Localização GPS</span>
                </button>
              )}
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
                  Estado selecionado: <strong>{selectedUfOverride}</strong>
                </span>
                <button
                  type="button"
                  onClick={handleResetToGpsLocation}
                  className="text-xs font-bold text-[#701a75] hover:underline"
                >
                  Usar GPS
                </button>
              </div>
            )}

            {/* Portals List (Direct selection & direct opening) */}
            <div className="overflow-y-auto p-2 divide-y divide-slate-100 flex-1">
              {filteredPortals.map((p) => {
                const isSelected = p.uf === currentPortal.uf;
                return (
                  <button
                    key={p.uf}
                    type="button"
                    onClick={(e) => handleSelectUf(p.uf, e)}
                    disabled={isRedirecting}
                    className={`w-full text-left p-3 rounded-2xl flex items-center justify-between transition active:scale-98 cursor-pointer ${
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

                    {isSelected ? (
                      <CheckCircle2 className="w-4 h-4 text-[#701a75] shrink-0 ml-2" />
                    ) : (
                      <ExternalLink className="w-3.5 h-3.5 text-slate-400 shrink-0 ml-2" />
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
                Outro estado ou âmbito federal:
              </span>
              <a
                href={NATIONAL_SINESP_PORTAL.url}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => executeDirectPortalOpen(NATIONAL_SINESP_PORTAL, e)}
                className="text-[11px] font-bold text-[#701a75] hover:underline flex items-center gap-1"
              >
                <span>Sinesp Cidadão (Federal)</span>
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
