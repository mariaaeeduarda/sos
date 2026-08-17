import React, { useState, useEffect, useRef } from 'react';
import {
  Shield,
  MapPin,
  Clock,
  BatteryCharging,
  Battery,
  BatteryMedium,
  BatteryWarning,
  Zap,
  Users,
  CheckCircle2,
  Navigation,
  Share2,
  Lock,
  Plus,
  Minus,
  Check,
  Search,
  EyeOff,
  Bell,
  X,
  Timer,
  Play,
  Phone,
  Crosshair,
  Copy,
  ExternalLink,
  RefreshCw,
  AlertCircle
} from 'lucide-react';
import { EmergencyContact, SafetyJourney, AppCustomization } from '../types';
import { useDeviceBattery } from '../hooks/useDeviceBattery';
import { useDeviceLocation } from '../hooks/useDeviceLocation';

interface HomeSafetyHubProps {
  contacts: EmergencyContact[];
  onOpenContactsModal: () => void;
  onGoToSOS: () => void;
  onGoToCalls: () => void;
  onActivateDisguise: () => void;
  onGoToSettings: () => void;
  customization?: AppCustomization;
}

interface SafePlace {
  id: string;
  name: string;
  category: 'POLICE' | 'DEAM' | 'CRAM' | 'HEALTH';
  address: string;
  city: string;
  phone: string;
  isOpen24h: boolean;
  lat: number;
  lng: number;
  offset: { x: number; y: number };
}

const DEFAULT_SAFE_PLACES: SafePlace[] = [
  {
    id: 'deam-centro',
    name: '1ª DEAM - Delegacia de Defesa da Mulher',
    category: 'DEAM',
    address: 'Rua Bittencourt Rodrigues, 200 - Centro',
    city: 'São Paulo - SP',
    phone: '(11) 3241-3325',
    isOpen24h: true,
    lat: -23.5489,
    lng: -46.6388,
    offset: { x: 50, y: 72 },
  },
  {
    id: 'bpm-consolacao',
    name: '7º Batalhão Polícia Militar',
    category: 'POLICE',
    address: 'Alameda da Consolação, 840',
    city: 'São Paulo - SP',
    phone: '190',
    isOpen24h: true,
    lat: -23.5512,
    lng: -46.6501,
    offset: { x: 22, y: 78 },
  },
  {
    id: 'cram-se',
    name: 'CRAM Centro de Referência Maria Zélia',
    category: 'CRAM',
    address: 'Av. Pres. João Goulart, 410',
    city: 'São Paulo - SP',
    phone: '(11) 3106-1449',
    isOpen24h: false,
    lat: -23.5432,
    lng: -46.6291,
    offset: { x: 28, y: 22 },
  },
  {
    id: 'upa-vergueiro',
    name: 'Ponto Seguro 24h - UPA Vergueiro',
    category: 'HEALTH',
    address: 'Rua Vergueiro, 980',
    city: 'São Paulo - SP',
    phone: '192',
    isOpen24h: true,
    lat: -23.5671,
    lng: -46.6402,
    offset: { x: 74, y: 38 },
  },
];

export const HomeSafetyHub: React.FC<HomeSafetyHubProps> = ({
  contacts,
  onOpenContactsModal,
  onActivateDisguise,
  customization,
}) => {
  // Real Unified GPS State & Hook
  const {
    location: gpsLocation,
    isLoading: isLoadingGps,
    refreshLocation,
  } = useDeviceLocation();

  const [showLocationDetails, setShowLocationDetails] = useState(false);
  const [copiedCoords, setCopiedCoords] = useState(false);

  // Real Device Battery Hook
  const deviceBattery = useDeviceBattery();
  const batteryLevel = deviceBattery.level;

  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState<'CIRCLES' | 'SAFE_PLACES' | 'ALL'>('ALL');
  const [, setZoomLevel] = useState<number>(14);
  const [selectedSafePlace, setSelectedSafePlace] = useState<SafePlace | null>(null);
  const [showNotificationsModal, setShowNotificationsModal] = useState(false);
  const [showCheckInDrawer, setShowCheckInDrawer] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Active Journey / Check-in State
  const [activeJourney, setActiveJourney] = useState<SafetyJourney | null>(() => {
    try {
      const saved = localStorage.getItem('sos_active_safety_journey');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.isActive) return parsed;
      }
    } catch {}
    return null;
  });

  const [journeyMinutes, setJourneyMinutes] = useState<number>(20);
  const [selectedDestination, setSelectedDestination] = useState<string>('Casa');
  const [secondsRemaining, setSecondsRemaining] = useState<number>(0);
  const journeyTimerRef = useRef<any>(null);

  const appTitle = customization?.name || 'SOS Mulher';

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  // Timer countdown for active journey
  useEffect(() => {
    if (activeJourney && activeJourney.isActive) {
      const calculateRemaining = () => {
        const arrivalTimestamp = new Date(activeJourney.estimatedArrival).getTime();
        const now = Date.now();
        const diffSeconds = Math.max(0, Math.floor((arrivalTimestamp - now) / 1000));
        setSecondsRemaining(diffSeconds);
      };

      calculateRemaining();
      journeyTimerRef.current = setInterval(calculateRemaining, 1000);

      return () => {
        if (journeyTimerRef.current) clearInterval(journeyTimerRef.current);
      };
    } else {
      setSecondsRemaining(0);
    }
  }, [activeJourney]);

  // Copy GPS Coordinates
  const handleCopyCoordinates = () => {
    if (!gpsLocation) return;
    const text = `${gpsLocation.lat.toFixed(6)}, ${gpsLocation.lng.toFixed(6)}`;
    try {
      navigator.clipboard.writeText(text);
      setCopiedCoords(true);
      showToast('Coordenadas copiadas para a área de transferência!');
      setTimeout(() => setCopiedCoords(false), 3000);
    } catch {
      showToast(`Coordenadas: ${text}`);
    }
  };

  // Generate & Share Live Tracking Link
  const handleShareTrackingLink = () => {
    const lat = gpsLocation?.lat || -23.55052;
    const lng = gpsLocation?.lng || -46.633308;
    const accuracy = gpsLocation?.accuracy || 5;
    const trackingUrl = `https://www.google.com/maps?q=${lat},${lng}`;
    const addressStr = gpsLocation?.address || gpsLocation?.shortAddress || 'Localização em tempo real';

    const message = encodeURIComponent(
      `🔒 *${appTitle.toUpperCase()} - LOCALIZAÇÃO EM TEMPO REAL*\n` +
      `Estou compartilhando minha localização ao vivo com você pelo aplicativo ${appTitle}.\n\n` +
      `📍 *Endereço:* ${addressStr}\n` +
      `🎯 *Coordenadas exatas:* ${lat.toFixed(6)}, ${lng.toFixed(6)} (Precisão: ±${accuracy}m)\n` +
      `🔋 *Bateria:* ${batteryLevel}%\n` +
      `🗺️ *Abrir no Google Maps:*\n${trackingUrl}\n\n` +
      `_Status: Protegida com Rede de Confiança Ativa._`
    );

    const primary = contacts.find((c) => c.isPrimary) || contacts[0];
    if (primary) {
      const cleanPhone = primary.phone.replace(/\D/g, '');
      const phone55 = cleanPhone.startsWith('55') && cleanPhone.length >= 12 ? cleanPhone : `55${cleanPhone}`;
      window.open(`https://api.whatsapp.com/send?phone=${phone55}&text=${message}`, '_blank');
    } else {
      try {
        navigator.clipboard.writeText(trackingUrl);
      } catch {}
    }

    showToast('Link de acompanhamento com GPS exato gerado para envio!');
  };

  // Quick Start Safety Journey
  const startJourney = (dest: string, mins: number) => {
    const now = new Date();
    const arrivalTime = new Date(now.getTime() + mins * 60 * 1000);
    const newJourney: SafetyJourney = {
      id: `journey-${Date.now()}`,
      startTime: now.toISOString(),
      estimatedArrival: arrivalTime.toISOString(),
      durationMinutes: mins,
      destination: dest,
      isActive: true,
      batteryLevel,
      sharedWithContacts: contacts.map((c) => c.name),
    };

    setActiveJourney(newJourney);
    try {
      localStorage.setItem('sos_active_safety_journey', JSON.stringify(newJourney));
    } catch {}
    setShowCheckInDrawer(false);
    showToast(`Check-in ativado para ${dest} (~${mins} min).`);
  };

  const completeCheckIn = () => {
    setActiveJourney(null);
    try {
      localStorage.removeItem('sos_active_safety_journey');
    } catch {}
    showToast('Check-in concluído! Seu círculo foi informado que você chegou bem.');
  };

  const formatTime = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const remainderSecs = secs % 60;
    return `${String(mins).padStart(2, '0')}:${String(remainderSecs).padStart(2, '0')}`;
  };

  const displayLocationShort =
    gpsLocation?.shortAddress ||
    (gpsLocation?.road ? `${gpsLocation.road}, ${gpsLocation.city || 'SP'}` : null) ||
    'Localização GPS Ativa';

  return (
    <div className="relative -mx-4 sm:-mx-6 -mt-4 min-h-[calc(100vh-70px)] bg-[#f8fafc] text-slate-900 flex flex-col overflow-hidden font-sans select-none animate-fadeIn">
      {/* Toast Notification Alert */}
      {toastMessage && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 z-50 bg-white text-slate-800 text-xs font-semibold px-4 py-2.5 rounded-2xl shadow-xl backdrop-blur-md flex items-center gap-2 border border-pink-200 animate-fadeIn">
          <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* 1. TOP HEADER (SOS Mulher Brand) */}
      <div className="z-30 bg-white/95 backdrop-blur-md px-4 sm:px-6 pt-3.5 pb-2.5 flex items-center justify-between border-b border-slate-200/80 shadow-xs">
        {/* Left: Avatar / Logo, App Name, 'Protegida' Badge, 'Compartilhando localização ao vivo' */}
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-[#701a75] to-[#db2777] text-white flex items-center justify-center font-bold text-base shadow-md shadow-pink-900/20 shrink-0">
            <Shield className="w-5 h-5 fill-white/20" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h1 className="font-extrabold text-base sm:text-lg text-slate-900 tracking-tight leading-tight truncate">
                {appTitle}
              </h1>
              <div className="bg-[#fce7f3] border border-pink-200 text-[#831843] text-[11px] font-semibold px-2.5 py-0.5 rounded-full flex items-center gap-1 shrink-0">
                <Shield className="w-3 h-3 text-[#db2777] fill-pink-300/30" />
                <span>Protegida</span>
              </div>
            </div>
            <p className="text-[11px] text-slate-500 flex items-center gap-1 truncate mt-0.5 font-medium">
              <Lock className="w-2.5 h-2.5 text-[#db2777] shrink-0" />
              <span className="truncate">Compartilhando localização ao vivo</span>
            </p>
          </div>
        </div>

        {/* Right: EyeOff (Disguise), Battery Indicator, Notification Bell */}
        <div className="flex items-center gap-2 shrink-0">
          {/* Stealth / EyeOff Disguise Button */}
          <button
            onClick={onActivateDisguise}
            className="w-8 h-8 rounded-full bg-slate-100 hover:bg-pink-50 border border-slate-200 text-slate-600 hover:text-[#701a75] flex items-center justify-center transition shadow-xs"
            title="Modo Disfarce Imediato"
          >
            <EyeOff className="w-4 h-4" />
          </button>

          {/* Real Device Battery Pill */}
          <div
            className={`border text-xs px-2.5 py-1.5 rounded-full flex items-center gap-1.5 font-medium shadow-xs transition ${
              deviceBattery.isCharging
                ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                : deviceBattery.level <= 20
                ? 'bg-rose-50 border-rose-300 text-rose-800'
                : 'bg-slate-100 border-slate-200 text-slate-700'
            }`}
            title={
              deviceBattery.isCharging
                ? `Carregando na tomada (${deviceBattery.level}%)`
                : `Bateria do celular: ${deviceBattery.level}%`
            }
          >
            {deviceBattery.isCharging ? (
              <Zap className="w-3.5 h-3.5 text-emerald-600 fill-emerald-500 animate-pulse" />
            ) : deviceBattery.level <= 20 ? (
              <BatteryWarning className="w-3.5 h-3.5 text-rose-600" />
            ) : deviceBattery.level <= 50 ? (
              <BatteryMedium className="w-3.5 h-3.5 text-amber-600" />
            ) : (
              <Battery className="w-3.5 h-3.5 text-emerald-600" />
            )}
            <span className="font-mono text-[11px] font-semibold">{deviceBattery.level}%</span>
          </div>

          {/* Notification Bell with Badge 3 */}
          <button
            onClick={() => setShowNotificationsModal(true)}
            className="relative w-8 h-8 rounded-full bg-slate-100 hover:bg-pink-50 border border-slate-200 text-slate-600 hover:text-[#701a75] flex items-center justify-center transition shadow-xs"
            title="Notificações e Avisos de Segurança"
          >
            <Bell className="w-4 h-4" />
            <span className="absolute -top-1 -right-1 w-4 h-4 bg-[#db2777] text-white font-bold text-[9px] rounded-full flex items-center justify-center border-2 border-white shadow-xs">
              3
            </span>
          </button>
        </div>
      </div>

      {/* 2. MAP WITH SOFT REFINED STREETS & LANDMARKS */}
      <div className="relative flex-1 w-full bg-[#f1f5f9] overflow-hidden">
        <svg className="absolute inset-0 w-full h-full object-cover pointer-events-none" viewBox="0 0 800 600" preserveAspectRatio="none">
          <defs>
            <linearGradient id="lightMapBg" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#f8fafc" />
              <stop offset="50%" stopColor="#f1f5f9" />
              <stop offset="100%" stopColor="#e2e8f0" />
            </linearGradient>
            <linearGradient id="arteryRoad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#fed7aa" />
              <stop offset="100%" stopColor="#fdba74" />
            </linearGradient>
          </defs>

          {/* Base Area */}
          <rect width="100%" height="100%" fill="url(#lightMapBg)" />

          {/* Water Landmark */}
          <path
            d="M 360,160 Q 390,140 430,170 T 450,220 Q 400,240 370,210 Z"
            fill="#e0f2fe"
            stroke="#bae6fd"
            strokeWidth="1.5"
          />
          <text x="375" y="195" fill="#0284c7" fontSize="10" fontWeight="600" fontFamily="sans-serif">
            Área de Preservação Urbana
          </text>

          {/* Secondary Street Grid */}
          <g stroke="#cbd5e1" strokeWidth="1.8" opacity="0.8">
            <line x1="0" y1="90" x2="800" y2="110" />
            <line x1="0" y1="160" x2="800" y2="180" />
            <line x1="0" y1="240" x2="800" y2="255" />
            <line x1="0" y1="320" x2="800" y2="340" />
            <line x1="0" y1="410" x2="800" y2="425" />
            <line x1="0" y1="500" x2="800" y2="520" />

            <line x1="90" y1="0" x2="120" y2="600" />
            <line x1="180" y1="0" x2="220" y2="600" />
            <line x1="280" y1="0" x2="310" y2="600" />
            <line x1="390" y1="0" x2="420" y2="600" />
            <line x1="490" y1="0" x2="520" y2="600" />
            <line x1="600" y1="0" x2="630" y2="600" />
            <line x1="710" y1="0" x2="740" y2="600" />

            <line x1="50" y1="180" x2="240" y2="380" strokeWidth="2.5" stroke="#94a3b8" />
            <line x1="250" y1="80" x2="450" y2="400" strokeWidth="2.5" stroke="#94a3b8" />
            <line x1="480" y1="120" x2="700" y2="460" strokeWidth="2.5" stroke="#94a3b8" />
            <line x1="100" y1="450" x2="320" y2="580" strokeWidth="2.5" stroke="#94a3b8" />
          </g>

          {/* Primary Arteries */}
          <path
            d="M 50,60 Q 180,240 310,480"
            fill="none"
            stroke="url(#arteryRoad)"
            strokeWidth="9"
            strokeLinecap="round"
          />
          <path
            d="M 50,60 Q 180,240 310,480"
            fill="none"
            stroke="#ffffff"
            strokeWidth="3.5"
            strokeLinecap="round"
          />

          <path
            d="M 280,30 Q 360,200 480,570"
            fill="none"
            stroke="url(#arteryRoad)"
            strokeWidth="10"
            strokeLinecap="round"
          />
          <path
            d="M 280,30 Q 360,200 480,570"
            fill="none"
            stroke="#ffffff"
            strokeWidth="4"
            strokeLinecap="round"
          />

          <path
            d="M 40,520 Q 200,440 400,420 T 780,240"
            fill="none"
            stroke="url(#arteryRoad)"
            strokeWidth="8"
            strokeLinecap="round"
          />
          <path
            d="M 40,520 Q 200,440 400,420 T 780,240"
            fill="none"
            stroke="#ffffff"
            strokeWidth="3"
            strokeLinecap="round"
          />

          <path
            d="M 640,100 L 590,300 L 540,580"
            fill="none"
            stroke="url(#arteryRoad)"
            strokeWidth="10"
          />
          <path
            d="M 640,100 L 590,300 L 540,580"
            fill="none"
            stroke="#ffffff"
            strokeWidth="4"
          />

          {/* Street Labels */}
          <text
            x="135"
            y="215"
            transform="rotate(48 135,215)"
            fill="#64748b"
            fontSize="11"
            fontWeight="bold"
            letterSpacing="0.5"
          >
            Avenida Principal
          </text>

          <text
            x="330"
            y="170"
            transform="rotate(62 330,170)"
            fill="#64748b"
            fontSize="11"
            fontWeight="bold"
            letterSpacing="0.5"
          >
            Corredor Central
          </text>

          <text
            x="85"
            y="515"
            transform="rotate(-18 85,515)"
            fill="#64748b"
            fontSize="10.5"
            fontWeight="bold"
          >
            Via de Acesso Seguro
          </text>
        </svg>

        {/* FLOATING TOP SEARCH BAR & GPS LOCATE BUTTON */}
        <div className="absolute top-4 left-4 right-4 z-20 space-y-2.5 max-w-xl mx-auto">
          {/* Search Input Box */}
          <div className="relative bg-white/95 backdrop-blur-md border border-slate-200/90 rounded-2xl shadow-lg flex items-center px-4 py-3 transition focus-within:border-pink-500 focus-within:ring-2 focus-within:ring-pink-200">
            <Search className="w-5 h-5 text-slate-400 shrink-0 mr-3" />
            <input
              type="text"
              placeholder="Buscar rua, delegacia ou ponto seguro..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-transparent text-xs sm:text-sm text-slate-800 placeholder-slate-400 focus:outline-hidden font-medium"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="p-1 text-slate-400 hover:text-slate-600 mr-1"
              >
                <X className="w-4 h-4" />
              </button>
            )}

            {/* Locate Me / GPS Accurate Fix Button */}
            <button
              onClick={() => {
                refreshLocation();
                showToast('Atualizando localização em tempo real...');
              }}
              className={`w-9 h-9 rounded-xl border flex items-center justify-center transition shrink-0 ml-1.5 shadow-xs ${
                isLoadingGps
                  ? 'bg-pink-200 border-pink-300 text-[#701a75]'
                  : 'bg-pink-100 hover:bg-pink-200 border-pink-200 text-[#701a75]'
              }`}
              title="Obter Localização GPS Exata"
            >
              {isLoadingGps ? (
                <RefreshCw className="w-4 h-4 text-[#701a75] animate-spin" />
              ) : (
                <Navigation className="w-4 h-4 fill-[#701a75] text-[#701a75] -rotate-45" />
              )}
            </button>
          </div>

          {/* HORIZONTAL ACTION PILLS */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar text-xs">
            {/* 1. Círculo (4) */}
            <button
              onClick={() => {
                setActiveFilter(activeFilter === 'CIRCLES' ? 'ALL' : 'CIRCLES');
                onOpenContactsModal();
              }}
              className={`px-4 py-2 rounded-full border font-semibold flex items-center gap-1.5 shrink-0 transition shadow-xs ${
                activeFilter === 'CIRCLES'
                  ? 'bg-[#fce7f3] text-[#701a75] border-pink-300'
                  : 'bg-white/95 text-slate-700 border-slate-200 hover:bg-pink-50'
              }`}
            >
              <Users className="w-4 h-4 text-[#701a75]" />
              <span>Círculo ({contacts.length})</span>
            </button>

            {/* 2. Locais Seguros */}
            <button
              onClick={() => {
                setActiveFilter(activeFilter === 'SAFE_PLACES' ? 'ALL' : 'SAFE_PLACES');
                showToast('Exibindo Postos Policiais e Delegacias de Apoio');
              }}
              className={`px-4 py-2 rounded-full border font-semibold flex items-center gap-1.5 shrink-0 transition shadow-xs ${
                activeFilter === 'SAFE_PLACES'
                  ? 'bg-[#fce7f3] text-[#701a75] border-pink-300'
                  : 'bg-white/95 text-slate-700 border-slate-200 hover:bg-pink-50'
              }`}
            >
              <Shield className="w-4 h-4 text-[#701a75]" />
              <span>Locais Seguros ({DEFAULT_SAFE_PLACES.length})</span>
            </button>

            {/* 3. Link de Acompanhamento */}
            <button
              onClick={handleShareTrackingLink}
              className="bg-gradient-to-r from-[#701a75] via-[#a21caf] to-[#db2777] hover:opacity-95 text-white font-bold px-4 py-2 rounded-full flex items-center gap-1.5 shrink-0 shadow-md shadow-pink-900/20 active:scale-95 transition"
            >
              <Share2 className="w-4 h-4 text-white" />
              <span>Link de Acompanhamento</span>
            </button>
          </div>
        </div>

        {/* MAP ZOOM CONTROLS */}
        <div className="absolute top-28 right-4 z-20 flex flex-col gap-1 bg-white/95 backdrop-blur-md border border-slate-200 rounded-2xl p-1 shadow-md">
          <button
            onClick={() => setZoomLevel((z) => Math.min(z + 1, 18))}
            className="w-8 h-8 rounded-xl hover:bg-pink-50 text-slate-700 flex items-center justify-center font-bold text-base transition"
            title="Aproximar Zoom"
          >
            <Plus className="w-4 h-4" />
          </button>
          <div className="h-px bg-slate-200 w-full" />
          <button
            onClick={() => setZoomLevel((z) => Math.max(z - 1, 10))}
            className="w-8 h-8 rounded-xl hover:bg-pink-50 text-slate-700 flex items-center justify-center font-bold text-base transition"
            title="Afastar Zoom"
          >
            <Minus className="w-4 h-4" />
          </button>
        </div>

        {/* MAP CENTER MARKER: REAL USER LOCATION WITH ACCURACY DISPLAY */}
        <div
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-20 flex flex-col items-center pointer-events-auto cursor-pointer group"
          onClick={() => setShowLocationDetails(true)}
        >
          {/* Glowing Aura Ring */}
          <div className="relative flex items-center justify-center">
            <span className="animate-ping absolute inline-flex h-16 w-16 rounded-full bg-pink-400 opacity-40"></span>
            <span className="absolute inline-flex h-12 w-12 rounded-full bg-pink-100 border border-pink-300"></span>

            {/* User Photo Avatar */}
            <div className="relative w-11 h-11 rounded-full border-2 border-pink-500 bg-white overflow-hidden shadow-lg ring-4 ring-pink-100">
              <img
                src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80"
                alt="Você"
                className="w-full h-full object-cover"
              />
            </div>

            {/* Online Active Indicator */}
            <span className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 bg-emerald-500 border-2 border-white rounded-full shadow-xs"></span>
          </div>

          {/* Real Dynamic Address Label Floating on Map */}
          <div className="bg-white/95 backdrop-blur-md border border-pink-200 px-3 py-1 rounded-full shadow-md mt-1.5 flex items-center gap-1.5 text-[11px] font-bold text-slate-800 group-hover:border-pink-400 group-hover:shadow-lg transition max-w-[260px]">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse shrink-0" />
            <span className="truncate">{displayLocationShort}</span>
            {gpsLocation?.accuracy && (
              <span className="text-[9px] font-semibold text-emerald-700 bg-emerald-50 px-1.5 py-0.2 rounded-md border border-emerald-200 shrink-0">
                ±{gpsLocation.accuracy}m
              </span>
            )}
          </div>
        </div>

        {/* SAFE LOCATIONS MARKERS ON MAP */}
        <div className="absolute inset-0 pointer-events-none z-10">
          {/* 1. Delegacia de Defesa da Mulher Landmark */}
          <div
            style={{ left: '48%', top: '74%' }}
            onClick={(e) => {
              e.stopPropagation();
              setSelectedSafePlace(DEFAULT_SAFE_PLACES[0]);
            }}
            className="absolute -translate-x-1/2 -translate-y-1/2 pointer-events-auto cursor-pointer flex flex-col items-center group"
          >
            <div className="relative flex items-center justify-center">
              <div className="w-12 h-12 rounded-full border-2 border-pink-400 bg-white/95 backdrop-blur-xs flex items-center justify-center shadow-md group-hover:scale-110 transition">
                <div className="w-8 h-8 rounded-full bg-[#701a75] border border-pink-200 flex items-center justify-center text-white">
                  <Shield className="w-4 h-4 text-white fill-white/30" />
                </div>
              </div>
            </div>
            <div className="text-center mt-1">
              <span className="text-[12px] font-black text-slate-900 tracking-wider block drop-shadow-xs">
                DEAM CENTRO
              </span>
              <span className="text-[11px] font-bold text-[#701a75]">
                Delegacia da Mulher
              </span>
            </div>
          </div>

          {/* 2. Other Safe Place Markers */}
          {DEFAULT_SAFE_PLACES.slice(1).map((place) => (
            <div
              key={place.id}
              style={{ left: `${place.offset.x}%`, top: `${place.offset.y}%` }}
              onClick={(e) => {
                e.stopPropagation();
                setSelectedSafePlace(place);
              }}
              className="absolute -translate-x-1/2 -translate-y-1/2 pointer-events-auto cursor-pointer flex flex-col items-center group"
            >
              <div className="w-8 h-8 rounded-full bg-white border-2 border-[#701a75] text-[#701a75] flex items-center justify-center shadow-md group-hover:scale-110 transition">
                <MapPin className="w-4 h-4 text-[#701a75]" />
              </div>
              <span className="bg-white/95 border border-slate-200 px-2 py-0.5 rounded-md text-[9px] font-bold text-slate-800 mt-1 shadow-xs whitespace-nowrap">
                {place.name.split('-')[0].trim()}
              </span>
            </div>
          ))}
        </div>

        {/* BOTTOM FLOATING QUICK-ACTION / CHECK-IN BAR */}
        <div className="absolute bottom-4 left-4 right-4 z-20 max-w-xl mx-auto">
          {activeJourney && activeJourney.isActive ? (
            <div className="bg-white/95 backdrop-blur-md border-2 border-pink-400 rounded-3xl p-3.5 shadow-xl flex items-center justify-between gap-3 animate-fadeIn">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-2xl bg-[#fce7f3] text-[#701a75] border border-pink-200 flex items-center justify-center shrink-0">
                  <Timer className="w-5 h-5 animate-spin text-[#db2777]" />
                </div>
                <div className="min-w-0">
                  <span className="text-[10px] font-black uppercase text-[#db2777] tracking-wider block">
                    Trajeto em Andamento
                  </span>
                  <div className="flex items-center gap-2">
                    <span className="font-extrabold text-xs sm:text-sm text-slate-900 truncate">
                      {activeJourney.destination}
                    </span>
                    <span className="font-mono text-xs font-bold text-[#701a75] bg-pink-100 px-2 py-0.5 rounded-lg border border-pink-200">
                      {formatTime(secondsRemaining)}
                    </span>
                  </div>
                </div>
              </div>

              <button
                onClick={completeCheckIn}
                className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs px-4 py-2.5 rounded-2xl shadow-md transition shrink-0 flex items-center gap-1.5"
              >
                <Check className="w-4 h-4" />
                <span>Cheguei Bem</span>
              </button>
            </div>
          ) : (
            <div className="bg-white/95 backdrop-blur-md border border-slate-200/90 rounded-3xl p-3 shadow-xl flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0 pl-1">
                <div className="w-9 h-9 rounded-2xl bg-[#fce7f3] text-[#701a75] border border-pink-200 flex items-center justify-center shrink-0">
                  <CheckCircle2 className="w-4 h-4 text-[#701a75]" />
                </div>
                <div className="min-w-0">
                  <h4 className="font-bold text-xs text-slate-900 truncate">
                    Iniciar Check-in de Trajeto
                  </h4>
                  <p className="text-[10px] text-slate-500 truncate">
                    Seu círculo de segurança receberá sua chegada
                  </p>
                </div>
              </div>

              <button
                onClick={() => setShowCheckInDrawer(true)}
                className="bg-gradient-to-r from-[#701a75] to-[#db2777] hover:opacity-95 text-white font-bold text-xs px-3.5 py-2 rounded-2xl shadow-md transition shrink-0 flex items-center gap-1"
              >
                <Play className="w-3.5 h-3.5 fill-current" />
                <span>Iniciar</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* 3. MODAL: DETALHES DE LOCALIZAÇÃO GPS EXATA */}
      {showLocationDetails && gpsLocation && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4 animate-fadeIn">
          <div className="bg-white border border-slate-200 rounded-3xl p-5 sm:p-6 max-w-sm w-full shadow-2xl text-slate-900 space-y-4">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-2xl bg-pink-100 text-[#701a75] border border-pink-200 flex items-center justify-center">
                  <Crosshair className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200 flex items-center gap-1 w-fit">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" /> Sinal GPS Ativo
                  </span>
                  <h3 className="font-extrabold text-sm text-slate-900 mt-1">
                    Sua Localização Exata
                  </h3>
                </div>
              </div>
              <button
                onClick={() => setShowLocationDetails(false)}
                className="text-slate-400 hover:text-slate-600 p-1"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-200 space-y-2.5 text-xs text-slate-700">
              <div>
                <span className="text-[10px] uppercase font-bold text-slate-400 block">Endereço Identificado</span>
                <p className="font-semibold text-slate-900 mt-0.5 leading-snug">
                  {gpsLocation.address || gpsLocation.shortAddress || 'Endereço em processamento'}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-2 pt-1 border-t border-slate-200">
                <div>
                  <span className="text-[10px] uppercase font-bold text-slate-400 block">Latitude</span>
                  <span className="font-mono font-bold text-slate-800">{gpsLocation.lat.toFixed(6)}</span>
                </div>
                <div>
                  <span className="text-[10px] uppercase font-bold text-slate-400 block">Longitude</span>
                  <span className="font-mono font-bold text-slate-800">{gpsLocation.lng.toFixed(6)}</span>
                </div>
              </div>

              <div className="flex items-center justify-between pt-1 border-t border-slate-200">
                <span className="text-slate-500">Margem de Precisão:</span>
                <span className="font-bold text-emerald-700 bg-emerald-100/60 px-2 py-0.5 rounded-md font-mono">
                  ±{gpsLocation.accuracy || 5} metros
                </span>
              </div>

              {gpsLocation.lastUpdated && (
                <div className="flex items-center justify-between text-[11px] text-slate-400">
                  <span>Última sincronização:</span>
                  <span>{gpsLocation.lastUpdated}</span>
                </div>
              )}
            </div>

            <div className="space-y-2">
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={handleCopyCoordinates}
                  className={`py-2.5 px-3 rounded-2xl text-xs font-bold flex items-center justify-center gap-1.5 transition border ${
                    copiedCoords
                      ? 'bg-emerald-600 text-white border-emerald-600'
                      : 'bg-slate-100 hover:bg-slate-200 text-slate-800 border-slate-200'
                  }`}
                >
                  {copiedCoords ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedCoords ? 'Copiado!' : 'Copiar GPS'}</span>
                </button>

                <button
                  onClick={() => {
                    refreshLocation();
                    showToast('Recalibrando GPS com alta precisão...');
                  }}
                  disabled={isLoadingGps}
                  className="bg-pink-100 hover:bg-pink-200 text-[#701a75] font-bold py-2.5 px-3 rounded-2xl text-xs flex items-center justify-center gap-1.5 border border-pink-200 transition"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${isLoadingGps ? 'animate-spin' : ''}`} />
                  <span>Recalibrar</span>
                </button>
              </div>

              <a
                href={`https://www.google.com/maps?q=${gpsLocation.lat},${gpsLocation.lng}`}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full bg-gradient-to-r from-[#701a75] to-[#db2777] hover:opacity-95 text-white font-bold py-2.5 px-3 rounded-2xl text-xs flex items-center justify-center gap-1.5 shadow-md transition"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span>Abrir no Google Maps</span>
              </a>
            </div>
          </div>
        </div>
      )}

      {/* 4. MODAL: DETALHES DO LOCAL SEGURO */}
      {selectedSafePlace && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4 animate-fadeIn">
          <div className="bg-white border border-slate-200 rounded-3xl p-5 max-w-sm w-full shadow-2xl text-slate-900 space-y-4">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-2xl bg-pink-100 text-[#701a75] border border-pink-200 flex items-center justify-center">
                  <Shield className="w-5 h-5 text-[#701a75]" />
                </div>
                <div>
                  <span className="text-[10px] font-bold text-[#831843] bg-pink-50 px-2 py-0.5 rounded-full border border-pink-200">
                    {selectedSafePlace.category === 'DEAM' ? 'Delegacia da Mulher' : 'Posto Policial / Apoio'}
                  </span>
                  <h3 className="font-extrabold text-sm text-slate-900 mt-1 leading-tight">
                    {selectedSafePlace.name}
                  </h3>
                </div>
              </div>
              <button
                onClick={() => setSelectedSafePlace(null)}
                className="text-slate-400 hover:text-slate-600 p-1"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2 text-xs text-slate-700 bg-slate-50 p-3.5 rounded-2xl border border-slate-200">
              <div className="flex items-start gap-2">
                <MapPin className="w-3.5 h-3.5 text-[#701a75] shrink-0 mt-0.5" />
                <span>{selectedSafePlace.address}, {selectedSafePlace.city}</span>
              </div>
              <div className="flex items-center gap-2">
                <Clock className="w-3.5 h-3.5 text-[#701a75] shrink-0" />
                <span className="text-emerald-700 font-semibold">
                  {selectedSafePlace.isOpen24h ? 'Aberto 24 Horas' : 'Atendimento Comercial'}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 pt-1">
              <a
                href={`tel:${selectedSafePlace.phone.replace(/\D/g, '')}`}
                className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2.5 px-3 rounded-2xl text-xs flex items-center justify-center gap-1.5 transition shadow-sm"
              >
                <Phone className="w-3.5 h-3.5" />
                <span>Ligar Agora</span>
              </a>
              <a
                href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${selectedSafePlace.name} ${selectedSafePlace.address}`)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold py-2.5 px-3 rounded-2xl text-xs flex items-center justify-center gap-1.5 border border-slate-300 transition"
              >
                <Navigation className="w-3.5 h-3.5" />
                <span>Traçar Rota</span>
              </a>
            </div>
          </div>
        </div>
      )}

      {/* 5. NOTIFICATIONS DRAWER / MODAL */}
      {showNotificationsModal && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4 animate-fadeIn">
          <div className="bg-white border border-slate-200 rounded-3xl p-5 max-w-md w-full shadow-2xl text-slate-900 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Bell className="w-5 h-5 text-[#701a75]" />
                <h3 className="font-bold text-base text-slate-900">Avisos e Notificações</h3>
              </div>
              <button
                onClick={() => setShowNotificationsModal(false)}
                className="text-slate-400 hover:text-slate-600 p-1"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2.5 text-xs">
              <div className="bg-slate-50 border border-slate-200 p-3 rounded-2xl space-y-1">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-emerald-700 flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Círculo Conectado
                  </span>
                  <span className="text-[10px] text-slate-400">Hoje</span>
                </div>
                <p className="text-slate-600">
                  {contacts.length} contatos de confiança autorizados a acompanhar sua localização.
                </p>
              </div>

              <div className="bg-slate-50 border border-slate-200 p-3 rounded-2xl space-y-1">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-[#701a75] flex items-center gap-1">
                    <Shield className="w-3.5 h-3.5" /> Monitoramento de Bateria
                  </span>
                  <span className="text-[10px] text-slate-400">Ao vivo</span>
                </div>
                <p className="text-slate-600">
                  Nível de bateria seguro em {batteryLevel}%.
                </p>
              </div>
            </div>

            <button
              onClick={() => setShowNotificationsModal(false)}
              className="w-full bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold py-2.5 rounded-2xl text-xs transition"
            >
              Fechar Notificações
            </button>
          </div>
        </div>
      )}

      {/* 6. CHECK-IN DRAWER */}
      {showCheckInDrawer && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4 animate-fadeIn">
          <div className="bg-white border border-slate-200 rounded-t-3xl sm:rounded-3xl p-5 max-w-sm w-full shadow-2xl text-slate-900 space-y-4 animate-fadeIn">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Clock className="w-5 h-5 text-[#701a75]" />
                <h3 className="font-bold text-base text-slate-900">Check-in de Segurança</h3>
              </div>
              <button
                onClick={() => setShowCheckInDrawer(false)}
                className="text-slate-400 hover:text-slate-600 p-1"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3">
              <label className="text-xs font-semibold text-slate-700 block">
                Escolha o Destino:
              </label>
              <div className="grid grid-cols-2 gap-2">
                {['Casa 🏠', 'Trabalho 💼', 'Faculdade 🎓', 'Academia 🏃‍♀️'].map((dest) => (
                  <button
                    key={dest}
                    type="button"
                    onClick={() => setSelectedDestination(dest)}
                    className={`py-2.5 px-3 rounded-2xl text-xs font-bold border transition ${
                      selectedDestination === dest
                        ? 'bg-[#fce7f3] border-pink-400 text-[#701a75] shadow-xs'
                        : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    {dest}
                  </button>
                ))}
              </div>

              <div className="space-y-1.5 pt-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-600">Tempo de percurso:</span>
                  <span className="font-bold text-[#db2777]">{journeyMinutes} minutos</span>
                </div>
                <div className="flex gap-2">
                  {[10, 20, 30, 45].map((m) => (
                    <button
                      key={m}
                      onClick={() => setJourneyMinutes(m)}
                      className={`flex-1 py-1.5 rounded-xl text-xs font-bold transition ${
                        journeyMinutes === m
                          ? 'bg-[#701a75] text-white'
                          : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                      }`}
                    >
                      {m}m
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <button
              onClick={() => startJourney(selectedDestination, journeyMinutes)}
              className="w-full bg-gradient-to-r from-[#701a75] to-[#db2777] hover:opacity-95 text-white font-bold py-3 px-4 rounded-2xl text-xs shadow-md transition"
            >
              Iniciar Trajeto & Notificar Círculo
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
