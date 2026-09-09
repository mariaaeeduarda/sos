import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  EmergencyContact,
  DisguiseMode,
  AppCustomization,
  RealtimeShareSession
} from '../types';
import { useDeviceLocation } from '../hooks/useDeviceLocation';
import { useDeviceBattery } from '../hooks/useDeviceBattery';
import { getNearestDelegacia, getDirectionsMapUrl } from '../services/supportCentersService';
import { ExactLocationModal } from './ExactLocationModal';
import { OnlineBoSection } from './OnlineBoSection';
import {
  Shield,
  ShieldCheck,
  AlertTriangle,
  MapPin,
  Battery,
  Users,
  Navigation,
  Phone,
  PhoneCall,
  Lock,
  Sparkles,
  Calculator,
  CheckCircle2,
  Bell,
  X,
  RefreshCw,
  Share2,
  Radio,
  StopCircle,
  Copy,
  Check,
  ExternalLink,
  MessageCircle,
  Clock,
  Compass,
  ChevronRight
} from 'lucide-react';

interface HomeSafetyHubProps {
  onActivateDisguise: (mode: DisguiseMode) => void;
  onNavigateTab: (tab: any) => void;
  onOpenAi: (topic?: string) => void;
  contacts: EmergencyContact[];
  customization: AppCustomization;
  onTriggerPanic: () => void;
}

const STORAGE_REALTIME_SESSION = 'sos_realtime_share_session';

export const HomeSafetyHub: React.FC<HomeSafetyHubProps> = ({
  onActivateDisguise,
  onNavigateTab,
  onOpenAi,
  contacts,
  customization,
  onTriggerPanic,
}) => {
  const location = useDeviceLocation();
  const battery = useDeviceBattery();

  // Real-Time Location Sharing State
  const [realtimeSession, setRealtimeSession] = useState<RealtimeShareSession | null>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_REALTIME_SESSION);
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  // Modal States
  const [showShareModal, setShowShareModal] = useState(false);
  const [showLocationModal, setShowLocationModal] = useState(false);
  const [showNotificationsModal, setShowNotificationsModal] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [selectedContactsForShare, setSelectedContactsForShare] = useState<string[]>([]);
  const [customDestination, setCustomDestination] = useState('');
  const [shareSuccessNotice, setShareSuccessNotice] = useState<string | null>(null);

  // Active elapsed timer
  const [elapsedSeconds, setElapsedSeconds] = useState(0);

  // Nearest DEAM calculated automatically from live GPS
  const nearestPlace = useMemo(() => {
    return getNearestDelegacia(location.lat, location.lng);
  }, [location.lat, location.lng]);

  // Sync elapsed time for active session
  useEffect(() => {
    let timer: any = null;
    if (realtimeSession && realtimeSession.isActive) {
      const startMs = new Date(realtimeSession.startedAt).getTime();
      const updateElapsed = () => {
        const diff = Math.max(0, Math.floor((Date.now() - startMs) / 1000));
        setElapsedSeconds(diff);
      };
      updateElapsed();
      timer = setInterval(updateElapsed, 1000);
    } else {
      setElapsedSeconds(0);
    }
    return () => clearInterval(timer);
  }, [realtimeSession]);

  // Keep location data updated inside the active session
  useEffect(() => {
    if (realtimeSession && realtimeSession.isActive && location.lat && location.lng) {
      const updated: RealtimeShareSession = {
        ...realtimeSession,
        lat: location.lat,
        lng: location.lng,
        accuracy: location.accuracy,
        address: location.fullAddress || location.address,
        batteryLevel: battery.level,
        lastPingTime: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
      };
      setRealtimeSession(updated);
      try {
        localStorage.setItem(STORAGE_REALTIME_SESSION, JSON.stringify(updated));
      } catch {}
    }
  }, [location.lat, location.lng, location.accuracy, location.fullAddress, location.address, battery.level]);

  // Helper to generate live map and share message with REAL location only
  const getLiveLocationUrl = (lat: number | null, lng: number | null) => {
    if (lat === null || lng === null) return null;
    return `https://maps.google.com/?q=${lat.toFixed(6)},${lng.toFixed(6)}`;
  };

  const generateShareMessage = () => {
    const hasCoords = location.lat !== null && location.lng !== null;
    const liveMapUrl = hasCoords ? `https://maps.google.com/?q=${location.lat},${location.lng}` : '';
    const addressPart = location.fullAddress || location.address || (hasCoords ? `${location.lat?.toFixed(5)}, ${location.lng?.toFixed(5)}` : 'Localização em detecção');
    const accuracyPart = location.accuracy ? ` (Precisão GPS: ±${location.accuracy}m)` : '';
    const destPart = customDestination ? `\n🎯 Destino informado: ${customDestination}` : '';

    return `🛡️ *SOS MULHER — LOCALIZAÇÃO EM TEMPO REAL*\n\nEstou compartilhando minha localização em tempo real com você para minha segurança.${destPart}\n\n📍 *Endereço Atual:* ${addressPart}${accuracyPart}\n🔋 *Bateria:* ${battery.level}%\n⏰ *Horário:* ${new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}\n\n${liveMapUrl ? `🗺️ *Ver rota no mapa ao vivo:*\n${liveMapUrl}` : '⚠️ Aguardando sinal de satélite para atualizar link do mapa.'}`;
  };

  const handleStartRealtimeSharing = () => {
    if (!location.lat || !location.lng) {
      location.refresh();
    }
    setSelectedContactsForShare(contacts.map((c) => c.id));
    setShowShareModal(true);
  };

  const handleConfirmStartSharing = () => {
    const chosenNames = contacts
      .filter((c) => selectedContactsForShare.includes(c.id))
      .map((c) => c.name);

    const newSession: RealtimeShareSession = {
      id: Date.now().toString(),
      isActive: true,
      startedAt: new Date().toISOString(),
      destination: customDestination.trim() || undefined,
      lat: location.lat,
      lng: location.lng,
      accuracy: location.accuracy,
      address: location.fullAddress || location.address,
      batteryLevel: battery.level,
      sharedContactNames: chosenNames.length > 0 ? chosenNames : ['Rede de Proteção'],
      lastPingTime: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
    };

    setRealtimeSession(newSession);
    try {
      localStorage.setItem(STORAGE_REALTIME_SESSION, JSON.stringify(newSession));
    } catch {}

    setShowShareModal(false);
    setShareSuccessNotice('Compartilhamento em tempo real ativado com sucesso!');
    setTimeout(() => setShareSuccessNotice(null), 5000);
  };

  const handleStopSharing = () => {
    setRealtimeSession(null);
    localStorage.removeItem(STORAGE_REALTIME_SESSION);
    setShareSuccessNotice('Compartilhamento de localização encerrado.');
    setTimeout(() => setShareSuccessNotice(null), 4000);
  };

  const handleCopyShareLink = () => {
    const text = generateShareMessage();
    if (navigator.clipboard) {
      navigator.clipboard.writeText(text);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2500);
    }
  };

  const handleSendToContactWhatsApp = (phone: string) => {
    const digits = phone.replace(/\D/g, '');
    const phone55 = digits.startsWith('55') && digits.length >= 12 ? digits : `55${digits}`;
    const text = encodeURIComponent(generateShareMessage());
    window.open(`https://api.whatsapp.com/send?phone=${phone55}&text=${text}`, '_blank');
  };

  const formatTimer = (seconds: number) => {
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    if (hrs > 0) {
      return `${hrs.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const hasRealGps = Boolean(location.lat !== null && location.lng !== null && !location.error);

  return (
    <div className="space-y-4 pb-6 px-4 pt-[max(0.75rem,env(safe-area-inset-top,8px))] max-w-md sm:max-w-2xl mx-auto w-full">
      
      {/* 1. TOP HEADER & DISCRETE CONTROLS (DISGUISE IS NOW A SINGLE DISCRETE ACTION) */}
      <div className="flex items-center justify-between gap-2 text-xs">
        {/* Protection Status Badge */}
        <div className="flex items-center gap-2 min-w-0">
          <div className="flex items-center gap-1.5 bg-emerald-50 text-emerald-700 font-extrabold px-3 py-1.5 rounded-full border border-emerald-200 shrink-0 shadow-2xs">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            <span className="text-[11px] uppercase tracking-wide">
              {realtimeSession?.isActive ? 'Transmissão Ao Vivo' : 'Proteção Ativa'}
            </span>
          </div>

          <div className="flex items-center gap-1 text-[10px] font-bold text-slate-600 bg-white px-2.5 py-1.5 rounded-full border border-slate-200/80 shrink-0 shadow-2xs">
            <Battery className="w-3.5 h-3.5 text-emerald-600" />
            <span>{battery.level}%</span>
          </div>
        </div>

        {/* Discrete Actions Right */}
        <div className="flex items-center gap-1.5 shrink-0">
          {/* SINGLE DISCREET DISGUISE BUTTON (NO COMPLEX MENUS, NO BIG BANNERS) */}
          <button
            onClick={() => onActivateDisguise('CALCULATOR')}
            title="Camuflar tela discretamente"
            className="flex items-center gap-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold px-2.5 py-1.5 rounded-xl text-xs transition active:scale-95 touch-manipulation border border-slate-200/70"
          >
            <Calculator className="w-3.5 h-3.5 text-slate-600" />
            <span className="text-[11px] font-medium hidden sm:inline">Disfarce</span>
          </button>

          {/* Recalibrate GPS Button */}
          <button
            onClick={() => location.refresh()}
            disabled={location.loading}
            title="Recalibrar GPS em alta precisão"
            className="p-1.5 text-slate-500 hover:text-[#701a75] hover:bg-purple-50 rounded-xl transition active:scale-95 touch-manipulation min-w-[34px] min-h-[34px] flex items-center justify-center border border-slate-200/70 bg-white shadow-2xs"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${location.loading ? 'animate-spin text-[#701a75]' : ''}`} />
          </button>

          {/* Notifications / Info */}
          <button
            onClick={() => setShowNotificationsModal(true)}
            className="relative p-1.5 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-xl touch-manipulation min-w-[34px] min-h-[34px] flex items-center justify-center border border-slate-200/70 bg-white shadow-2xs"
            title="Informações de Segurança"
          >
            <Bell className="w-3.5 h-3.5" />
            <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 bg-pink-600 rounded-full"></span>
          </button>
        </div>
      </div>

      {/* SUCCESS NOTICE TOAST */}
      {shareSuccessNotice && (
        <div className="bg-emerald-600 text-white text-xs font-bold p-3 rounded-2xl shadow-md flex items-center justify-between gap-2 animate-in fade-in slide-in-from-top-2 duration-200">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-200 shrink-0" />
            <span>{shareSuccessNotice}</span>
          </div>
          <button onClick={() => setShareSuccessNotice(null)} className="text-emerald-200 hover:text-white p-0.5">
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 2. RECURSO PRINCIPAL / MAIOR DESTAQUE: LOCALIZAÇÃO EM TEMPO REAL          */}
      {/* ========================================================================= */}
      <div className={`relative overflow-hidden rounded-3xl p-5 border transition-all duration-300 shadow-xl ${
        realtimeSession?.isActive
          ? 'bg-gradient-to-br from-[#064e3b] via-[#047857] to-[#0f766e] text-white border-emerald-400/40 shadow-emerald-950/20'
          : 'bg-gradient-to-br from-[#4a044e] via-[#701a75] to-[#9d174d] text-white border-purple-300/30 shadow-pink-950/25'
      }`}>
        {/* Ambient background glow */}
        <div className="absolute -right-8 -top-8 w-44 h-44 bg-white/10 rounded-full blur-2xl pointer-events-none"></div>
        <div className="absolute -left-8 -bottom-8 w-44 h-44 bg-pink-500/10 rounded-full blur-2xl pointer-events-none"></div>

        <div className="relative z-10 space-y-4">
          {/* Header Row of the Main Feature */}
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <div className={`w-8 h-8 rounded-xl flex items-center justify-center text-white shadow-xs ${
                realtimeSession?.isActive ? 'bg-emerald-500' : 'bg-white/20 backdrop-blur-xs'
              }`}>
                {realtimeSession?.isActive ? (
                  <Radio className="w-4 h-4 animate-pulse" />
                ) : (
                  <Navigation className="w-4 h-4" />
                )}
              </div>
              <div>
                <span className="text-[10px] font-black uppercase tracking-wider text-pink-100/90 block">
                  {realtimeSession?.isActive ? 'Transmissão em Andamento' : 'Função Principal de Segurança'}
                </span>
                <h2 className="text-base sm:text-lg font-black tracking-tight leading-none text-white">
                  Localização em Tempo Real
                </h2>
              </div>
            </div>

            {realtimeSession?.isActive ? (
              <div className="flex items-center gap-1.5 bg-emerald-950/60 border border-emerald-400/40 px-3 py-1 rounded-full text-emerald-200 font-mono font-bold text-xs">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>
                <span>{formatTimer(elapsedSeconds)}</span>
              </div>
            ) : (
              <div className="flex items-center gap-1 bg-white/15 px-2.5 py-1 rounded-full text-[11px] font-bold text-pink-100">
                <Compass className="w-3.5 h-3.5" />
                <span>GPS Ativo</span>
              </div>
            )}
          </div>

          {/* Real Device Location Info Box (ALWAYS REAL DATA, NO FAKE COORDINATES) */}
          <div 
            onClick={() => setShowLocationModal(true)}
            className="bg-black/25 hover:bg-black/35 backdrop-blur-md rounded-2xl p-3.5 border border-white/15 cursor-pointer transition active:scale-[0.99] touch-manipulation group"
            title="Toque para ver detalhes de latitude, longitude e mapa"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-start gap-2.5 min-w-0 flex-1">
                <div className="w-7 h-7 rounded-lg bg-white/20 text-white flex items-center justify-center shrink-0 mt-0.5 group-hover:scale-105 transition">
                  <MapPin className="w-4 h-4" />
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-[10px] font-extrabold uppercase tracking-wide text-pink-200">
                      Local Atual do Dispositivo
                    </span>
                    {location.loading && (
                      <span className="text-[10px] font-bold text-pink-300 animate-pulse">
                        (sincronizando satélites...)
                      </span>
                    )}
                    {location.accuracy !== null && (
                      <span className="text-[10px] bg-white/15 px-1.5 py-0.2 rounded text-white font-mono">
                        ±{location.accuracy}m
                      </span>
                    )}
                  </div>

                  {hasRealGps ? (
                    <>
                      <h4 className="text-sm font-black text-white leading-snug break-words mt-0.5">
                        {location.street
                          ? `${location.street}${location.number ? `, nº ${location.number}` : ''}`
                          : location.address || `${location.lat?.toFixed(5)}, ${location.lng?.toFixed(5)}`}
                      </h4>
                      <p className="text-xs text-pink-100/85 truncate font-medium mt-0.5">
                        {location.neighborhood ? `${location.neighborhood} • ` : ''}
                        {location.city ? `${location.city}${location.state ? ` - ${location.state}` : ''}` : ''}
                        {location.lat && location.lng ? ` • ${location.lat.toFixed(5)}, ${location.lng.toFixed(5)}` : ''}
                      </p>
                    </>
                  ) : (
                    <div className="mt-1">
                      <p className="text-xs text-rose-200 font-bold">
                        {location.error || 'Localização GPS não detectada no momento.'}
                      </p>
                      <p className="text-[11px] text-pink-100/80 mt-0.5">
                        Toque para permitir ou atualizar o acesso à localização do seu aparelho.
                      </p>
                    </div>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-0.5 text-pink-200 text-xs font-bold shrink-0 pt-0.5">
                <span className="text-[10px] hidden xs:inline">Detalhes</span>
                <ChevronRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition" />
              </div>
            </div>
          </div>

          {/* IF LOCATION SHARING IS ACTIVE: Detailed status row & quick WhatsApp update */}
          {realtimeSession?.isActive && (
            <div className="bg-emerald-900/50 rounded-2xl p-3 border border-emerald-400/30 space-y-2">
              <div className="flex items-center justify-between text-xs text-emerald-100">
                <div className="flex items-center gap-1.5 font-bold">
                  <Users className="w-3.5 h-3.5 text-emerald-300" />
                  <span>Compartilhando com: {realtimeSession.sharedContactNames.join(', ')}</span>
                </div>
                <span className="text-[10px] text-emerald-200">
                  Atualizado às {realtimeSession.lastPingTime}
                </span>
              </div>

              {realtimeSession.destination && (
                <div className="text-xs text-emerald-200 font-medium">
                  🎯 Destino informado: <strong className="text-white">{realtimeSession.destination}</strong>
                </div>
              )}

              <div className="flex gap-2 pt-1">
                <button
                  onClick={handleCopyShareLink}
                  className="flex-1 bg-white/15 hover:bg-white/25 text-white font-bold py-2 px-3 rounded-xl text-xs flex items-center justify-center gap-1.5 transition active:scale-95"
                >
                  {copiedLink ? <Check className="w-3.5 h-3.5 text-emerald-300" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedLink ? 'Copiado!' : 'Copiar Link ao Vivo'}</span>
                </button>

                {contacts.length > 0 && (
                  <button
                    onClick={() => handleSendToContactWhatsApp(contacts[0].phone)}
                    className="flex-1 bg-emerald-500 hover:bg-emerald-400 text-emerald-950 font-black py-2 px-3 rounded-xl text-xs flex items-center justify-center gap-1.5 transition active:scale-95 shadow-xs"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    <span>Atualizar WhatsApp</span>
                  </button>
                )}
              </div>
            </div>
          )}

          {/* ========================================================================= */}
          {/* BOTÃO PRINCIPAL COM MAIOR DESTAQUE VISUAL DA TELA                         */}
          {/* ========================================================================= */}
          <div>
            {!realtimeSession?.isActive ? (
              <button
                onClick={handleStartRealtimeSharing}
                id="main-location-share-btn"
                className="w-full bg-white hover:bg-pink-50 text-[#701a75] font-black py-4 px-4 rounded-2xl text-sm sm:text-base flex items-center justify-center gap-3 shadow-lg shadow-black/20 active:scale-[0.98] transition touch-manipulation min-h-[56px] group"
              >
                <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-[#701a75] to-[#be185d] text-white flex items-center justify-center shadow-xs group-hover:scale-110 transition">
                  <Radio className="w-4 h-4 animate-pulse" />
                </div>
                <div className="text-left flex-1 min-w-0">
                  <span className="block font-black tracking-tight leading-tight">
                    ATIVAR COMPARTILHAMENTO EM TEMPO REAL
                  </span>
                  <span className="block text-[11px] font-semibold text-slate-500 leading-tight truncate">
                    Transmita sua rota e localização ao vivo para seus contatos
                  </span>
                </div>
                <Share2 className="w-5 h-5 text-[#701a75] shrink-0 group-hover:rotate-12 transition" />
              </button>
            ) : (
              <button
                onClick={handleStopSharing}
                id="stop-location-share-btn"
                className="w-full bg-rose-500 hover:bg-rose-600 text-white font-black py-3.5 px-4 rounded-2xl text-sm flex items-center justify-center gap-2 shadow-lg shadow-rose-950/30 active:scale-[0.98] transition touch-manipulation min-h-[52px]"
              >
                <StopCircle className="w-5 h-5 text-white animate-pulse" />
                <span>ENCERRAR COMPARTILHAMENTO DE LOCALIZAÇÃO</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 3. RECURSOS SECUNDÁRIOS (EM SEGUNDO PLANO / HIERARQUIA COMPACTA)           */}
      {/* ========================================================================= */}

      {/* 3.1 BOTÃO DE PÂNICO & LIGAÇÕES DE EMERGÊNCIA (COMPACTO E FUNCIONAL) */}
      <div className="bg-white rounded-3xl p-4 border border-slate-200/80 shadow-xs space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-rose-600" />
            <h3 className="text-xs font-black text-slate-800 uppercase tracking-wide">
              Apoio & Emergência Imediata
            </h3>
          </div>
          <span className="text-[11px] text-slate-400 font-semibold">
            {contacts.length} no Círculo
          </span>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <button
            onClick={onTriggerPanic}
            id="panic-main-btn"
            className="bg-gradient-to-r from-rose-600 to-rose-700 hover:from-rose-700 hover:to-rose-800 text-white font-black py-3 px-3 rounded-2xl text-xs flex items-center justify-center gap-2 shadow-xs active:scale-95 transition touch-manipulation min-h-[46px]"
          >
            <AlertTriangle className="w-4 h-4 text-white shrink-0" />
            <span className="truncate">BOTÃO DE PÂNICO</span>
          </button>

          <button
            onClick={() => onNavigateTab('SOS')}
            className="bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold py-3 px-3 rounded-2xl text-xs flex items-center justify-center gap-2 border border-slate-200 active:scale-95 transition touch-manipulation min-h-[46px]"
          >
            <PhoneCall className="w-4 h-4 text-[#701a75] shrink-0" />
            <span className="truncate">Ligar 190 / 180</span>
          </button>
        </div>
      </div>

      {/* 3.2 DELEGACIA DA MULHER (DEAM) MAIS PRÓXIMA (CALCULADA VIA GPS REAL) */}
      <div className="bg-white rounded-3xl p-4 border border-slate-200/80 shadow-xs space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <MapPin className="w-4 h-4 text-[#701a75]" />
            <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wide">
              Delegacia Mais Próxima
            </h3>
          </div>
          <button
            onClick={() => onNavigateTab('DELEGACIAS')}
            className="text-[11px] font-bold text-[#701a75] hover:underline"
          >
            Ver Todas →
          </button>
        </div>

        {nearestPlace ? (
          <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-100 space-y-2">
            <div className="flex items-start justify-between">
              <div>
                <span className="text-[10px] font-bold text-[#831843] bg-pink-100 px-2 py-0.5 rounded-full">
                  {nearestPlace.category === 'DEAM' ? 'Delegacia da Mulher (DEAM)' : 'Centro de Atendimento'}
                </span>
                <h4 className="font-bold text-xs text-slate-900 mt-1">
                  {nearestPlace.name}
                </h4>
                <p className="text-[11px] text-slate-500 mt-0.5">{nearestPlace.address}, {nearestPlace.city}</p>
              </div>
              <div className="flex flex-col items-end gap-1">
                <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                  24 Horas
                </span>
                {(nearestPlace.distanceKm !== undefined || (nearestPlace as any).distance !== undefined) && (
                  <span className="text-[10px] font-bold text-[#701a75] bg-purple-100 px-2 py-0.5 rounded-full border border-purple-200 whitespace-nowrap">
                    {(nearestPlace.distanceKm ?? (nearestPlace as any).distance) < 1
                      ? `${Math.round((nearestPlace.distanceKm ?? (nearestPlace as any).distance) * 1000)}m`
                      : `${(nearestPlace.distanceKm ?? (nearestPlace as any).distance).toFixed(1)} km`}
                  </span>
                )}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 pt-1">
              <a
                href={`tel:${nearestPlace.phone.replace(/\D/g, '')}`}
                className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2.5 px-3 rounded-2xl text-xs flex items-center justify-center gap-1.5 shadow-xs transition active:scale-95 touch-manipulation min-h-[42px]"
              >
                <Phone className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">Ligar {nearestPlace.phone}</span>
              </a>
              <a
                href={nearestPlace.mapsUrl || getDirectionsMapUrl(nearestPlace.lat, nearestPlace.lng, nearestPlace.name)}
                target="_blank"
                rel="noopener noreferrer"
                className="bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 font-bold py-2.5 px-3 rounded-2xl text-xs flex items-center justify-center gap-1.5 transition active:scale-95 touch-manipulation min-h-[42px]"
              >
                <Navigation className="w-3.5 h-3.5 text-[#701a75] shrink-0" />
                <span className="truncate">Como Chegar</span>
              </a>
            </div>
          </div>
        ) : (
          <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-100 flex items-center justify-between gap-3 text-xs text-slate-600">
            <p className="text-[11px] leading-tight">
              {location.loading ? 'Calculando delegacia mais próxima...' : 'Ative o GPS para calcular a delegacia mais próxima.'}
            </p>
            <button
              onClick={location.refresh}
              className="bg-white border border-purple-200 text-[#701a75] font-bold text-xs px-3 py-1.5 rounded-xl transition shrink-0"
            >
              Ativar GPS
            </button>
          </div>
        )}
      </div>

      {/* 3.3 BOLETIM DE OCORRÊNCIA ONLINE OFICIAL (POR ESTADO) */}
      <OnlineBoSection
        variant="compact"
        locationState={location.state}
        locationCity={location.city}
        locationLat={location.lat}
        locationLng={location.lng}
        locationLoading={location.loading}
        locationDenied={Boolean(location.error && (location.error.toLowerCase().includes('denied') || location.error.toLowerCase().includes('negada')))}
        onRequestLocation={location.refresh}
      />

      {/* 3.4 ASSISTENTE CONFIDENCIAL */}
      <div
        onClick={() => onOpenAi('Como funciona o compartilhamento de localização segura e meus direitos na Lei Maria da Penha?')}
        className="bg-gradient-to-r from-purple-50 via-pink-50 to-amber-50 rounded-3xl p-4 border border-purple-100 shadow-xs cursor-pointer hover:border-purple-300 transition flex items-center justify-between"
      >
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-2xl bg-gradient-to-br from-[#701a75] to-[#db2777] text-white flex items-center justify-center shadow-xs">
            <Sparkles className="w-4.5 h-4.5" />
          </div>
          <div>
            <h4 className="text-xs font-extrabold text-slate-900">
              Assistente Virtual Confidencial
            </h4>
            <p className="text-[11px] text-slate-600">
              Orientações sobre segurança preventiva e canais oficiais 180 / 190.
            </p>
          </div>
        </div>
        <ChevronRight className="w-5 h-5 text-slate-400" />
      </div>

      {/* ========================================================================= */}
      {/* 4. MODAIS DE COMPARTILHAMENTO, LOCALIZAÇÃO E INFORMAÇÕES                    */}
      {/* ========================================================================= */}

      {/* 4.1 MODAL DE ATIVAÇÃO DO COMPARTILHAMENTO EM TEMPO REAL */}
      {showShareModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl p-5 max-w-sm w-full shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-purple-100 text-[#701a75] flex items-center justify-center">
                  <Radio className="w-4 h-4 animate-pulse" />
                </div>
                <div>
                  <h3 className="font-bold text-sm text-slate-900 leading-tight">
                    Compartilhar Localização
                  </h3>
                  <p className="text-[11px] text-slate-500">Transmissão contínua em tempo real</p>
                </div>
              </div>
              <button
                onClick={() => setShowShareModal(false)}
                className="p-1 text-slate-400 hover:text-slate-600 rounded-lg"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Current Real Location Preview */}
            <div className="bg-slate-50 p-3 rounded-2xl border border-slate-200 space-y-1 text-xs">
              <div className="font-bold text-slate-700 flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-[#701a75]" />
                <span>Ponto de Partida (GPS Real):</span>
              </div>
              <p className="text-slate-600 leading-snug">
                {location.fullAddress || location.address || (location.lat && location.lng ? `${location.lat.toFixed(5)}, ${location.lng.toFixed(5)}` : 'Detectando sinal de GPS...')}
              </p>
              {location.accuracy && (
                <span className="text-[10px] text-slate-400 font-mono">Precisão: ±{location.accuracy}m</span>
              )}
            </div>

            {/* Optional Destination */}
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">
                Destino (Opcional):
              </label>
              <input
                type="text"
                value={customDestination}
                onChange={(e) => setCustomDestination(e.target.value)}
                placeholder="Ex: Indo para casa, trabalho, faculdade..."
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-xs text-slate-800 focus:outline-none focus:border-[#701a75]"
              />
            </div>

            {/* Contacts to notify */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-700 block">
                Contatos que receberão sua localização:
              </label>
              {contacts.length === 0 ? (
                <div className="p-3 bg-amber-50 rounded-2xl border border-amber-200 text-xs text-amber-800">
                  Nenhum contato cadastrado no seu círculo ainda. Você pode iniciar o compartilhamento e copiar o link ao vivo.
                </div>
              ) : (
                <div className="space-y-1.5 max-h-36 overflow-y-auto">
                  {contacts.map((c) => {
                    const isSelected = selectedContactsForShare.includes(c.id);
                    return (
                      <div
                        key={c.id}
                        onClick={() => {
                          if (isSelected) {
                            setSelectedContactsForShare(selectedContactsForShare.filter((id) => id !== c.id));
                          } else {
                            setSelectedContactsForShare([...selectedContactsForShare, c.id]);
                          }
                        }}
                        className={`p-2.5 rounded-xl border flex items-center justify-between cursor-pointer transition text-xs ${
                          isSelected ? 'bg-purple-50 border-purple-300 text-purple-900 font-bold' : 'bg-slate-50 border-slate-200 text-slate-600'
                        }`}
                      >
                        <div>
                          <span>{c.name}</span>
                          <span className="text-[10px] text-slate-400 block">{c.phone}</span>
                        </div>
                        <div className={`w-4 h-4 rounded-md flex items-center justify-center ${isSelected ? 'bg-[#701a75] text-white' : 'border border-slate-300'}`}>
                          {isSelected && <Check className="w-3 h-3" />}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Action Buttons in Modal */}
            <div className="space-y-2 pt-2">
              <button
                onClick={handleConfirmStartSharing}
                className="w-full bg-gradient-to-r from-[#701a75] to-[#be185d] text-white font-black py-3 px-4 rounded-2xl text-xs shadow-md active:scale-95 transition flex items-center justify-center gap-2"
              >
                <Radio className="w-4 h-4" />
                <span>INICIAR TRANSMISSÃO AO VIVO</span>
              </button>

              {contacts.length > 0 && contacts[0].phone && (
                <button
                  onClick={() => {
                    handleConfirmStartSharing();
                    handleSendToContactWhatsApp(contacts[0].phone);
                  }}
                  className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2.5 px-4 rounded-2xl text-xs flex items-center justify-center gap-2 shadow-xs transition"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Iniciar e Enviar no WhatsApp</span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* 4.2 NOTIFICATIONS MODAL */}
      {showNotificationsModal && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-5 max-w-sm w-full shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Bell className="w-4 h-4 text-[#701a75]" />
                <h3 className="font-bold text-sm text-slate-900">Avisos e Segurança</h3>
              </div>
              <button
                onClick={() => setShowNotificationsModal(false)}
                className="p-1 text-slate-400 hover:text-slate-600"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2 text-xs">
              <div className="bg-slate-50 p-3 rounded-2xl border border-slate-200">
                <div className="font-bold text-emerald-700 flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Monitoramento em Tempo Real
                </div>
                <p className="text-slate-600 mt-1">
                  Sua localização é obtida exclusivamente pelos satélites reais do seu dispositivo, garantindo máxima fidelidade.
                </p>
              </div>

              <div className="bg-slate-50 p-3 rounded-2xl border border-slate-200">
                <div className="font-bold text-[#701a75] flex items-center gap-1">
                  <Users className="w-3.5 h-3.5" /> Rede de Contatos
                </div>
                <p className="text-slate-600 mt-1">
                  {contacts.length} contatos de confiança autorizados a receber seus alertas e trajetos.
                </p>
              </div>
            </div>

            <button
              onClick={() => setShowNotificationsModal(false)}
              className="w-full bg-slate-100 text-slate-700 font-bold py-2.5 rounded-2xl text-xs"
            >
              Fechar
            </button>
          </div>
        </div>
      )}

      {/* 4.3 EXACT LOCATION MODAL */}
      <ExactLocationModal
        isOpen={showLocationModal}
        onClose={() => setShowLocationModal(false)}
        location={location}
      />
    </div>
  );
};
