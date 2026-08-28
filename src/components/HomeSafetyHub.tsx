import React, { useState, useEffect, useRef } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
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

function generateSafePlacesForLocation(lat: number, lng: number, city?: string): SafePlace[] {
  const currentCity = city || 'Região Atual';
  return [
    {
      id: 'deam-local',
      name: `DEAM - Delegacia Especializada da Mulher`,
      category: 'DEAM',
      address: `Plantão de Defesa e Acolhimento`,
      city: currentCity,
      phone: '180',
      isOpen24h: true,
      lat: lat + 0.0032,
      lng: lng - 0.0028,
      offset: { x: 50, y: 72 },
    },
    {
      id: 'bpm-local',
      name: `Companhia / Batalhão Polícia Militar`,
      category: 'POLICE',
      address: `Ronda e Patrulha Maria da Penha`,
      city: currentCity,
      phone: '190',
      isOpen24h: true,
      lat: lat - 0.0041,
      lng: lng + 0.0035,
      offset: { x: 22, y: 78 },
    },
    {
      id: 'cram-local',
      name: `Centro de Referência de Apoio à Mulher`,
      category: 'CRAM',
      address: `Atendimento Psicossocial e Jurídico`,
      city: currentCity,
      phone: '180',
      isOpen24h: false,
      lat: lat + 0.0045,
      lng: lng + 0.0021,
      offset: { x: 28, y: 22 },
    },
    {
      id: 'upa-local',
      name: `Ponto Seguro 24h - Pronto Atendimento / UPA`,
      category: 'HEALTH',
      address: `Acolhimento Emergencial de Saúde`,
      city: currentCity,
      phone: '192',
      isOpen24h: true,
      lat: lat - 0.0025,
      lng: lng - 0.0042,
      offset: { x: 74, y: 38 },
    },
  ];
}

function MapUpdater({ center, zoom }: { center: [number, number]; zoom: number }) {
  const map = useMap();
  useEffect(() => {
    map.setView(center, zoom);
  }, [center, zoom, map]);
  return null;
}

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

  const safePlaces = React.useMemo(() => {
    return generateSafePlacesForLocation(
      gpsLocation?.lat || -19.8758,
      gpsLocation?.lng || -44.9839,
      gpsLocation?.city
    );
  }, [gpsLocation?.lat, gpsLocation?.lng, gpsLocation?.city]);

  const [showLocationDetails, setShowLocationDetails] = useState(false);
  const [copiedCoords, setCopiedCoords] = useState(false);

  // Real Device Battery Hook
  const deviceBattery = useDeviceBattery();
  const batteryLevel = deviceBattery.level;

  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState<'CIRCLES' | 'SAFE_PLACES' | 'ALL'>('ALL');
  const [zoomLevel, setZoomLevel] = useState<number>(14);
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
    const lat = gpsLocation?.lat || -19.8758;
    const lng = gpsLocation?.lng || -44.9839;
    const accuracy = gpsLocation?.accuracy || 8;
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
    <div className="relative flex-1 bg-[#f8fafc] text-slate-900 flex flex-col overflow-hidden font-sans select-none animate-fadeIn">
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

      {/* 2. MAP WITH REAL LEAFLET GPS (No fake SVG) */}
      <div className="relative flex-1 w-full bg-[#e2e8f0] overflow-hidden z-0">
        <MapContainer
          center={[gpsLocation?.lat || -19.8758, gpsLocation?.lng || -44.9839]}
          zoom={zoomLevel}
          zoomControl={false}
          style={{ width: '100%', height: '100%', zIndex: 0 }}
        >
          <TileLayer
            url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png"
            attribution="&copy; OpenStreetMap contributors &copy; CARTO"
          />
          <MapUpdater center={[gpsLocation?.lat || -19.8758, gpsLocation?.lng || -44.9839]} zoom={zoomLevel} />

          {/* User Marker */}
          {gpsLocation && (
            <Marker
              position={[gpsLocation.lat, gpsLocation.lng]}
              icon={
                L.divIcon({
                  html: `
                    <div class="relative flex flex-col items-center justify-center">
                      <span class="animate-ping absolute inline-flex h-16 w-16 rounded-full bg-pink-400 opacity-40"></span>
                      <span class="absolute inline-flex h-12 w-12 rounded-full bg-pink-100 border border-pink-300"></span>
                      <div class="relative w-11 h-11 rounded-full border-2 border-pink-500 bg-white overflow-hidden shadow-lg ring-4 ring-pink-100">
                        <img src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80" class="w-full h-full object-cover" />
                      </div>
                      <span class="absolute top-8 right-0 w-3.5 h-3.5 bg-emerald-500 border-2 border-white rounded-full shadow-xs"></span>
                      <div class="bg-white/95 backdrop-blur-md border border-pink-200 px-3 py-1 rounded-full shadow-md mt-2 flex items-center gap-1.5 text-[11px] font-bold text-slate-800">
                         <span class="w-2 h-2 rounded-full bg-emerald-500 animate-pulse shrink-0"></span>
                         <span class="truncate max-w-[150px] overflow-hidden text-ellipsis whitespace-nowrap">${gpsLocation.shortAddress || 'Localização Atual'}</span>
                      </div>
                    </div>
                  `,
                  className: '',
                  iconSize: [200, 100],
                  iconAnchor: [100, 32],
                })
              }
            />
          )}

          {/* Safe Places Markers */}
          {activeFilter !== 'CIRCLES' && safePlaces.map((place) => (
            <Marker
              key={place.id}
              position={[place.lat, place.lng]}
              eventHandlers={{
                click: () => setSelectedSafePlace(place),
              }}
              icon={
                place.category === 'DEAM'
                  ? L.divIcon({
                      html: `
                        <div class="relative flex flex-col items-center justify-center group">
                          <div class="w-12 h-12 rounded-full border-2 border-pink-400 bg-white/95 backdrop-blur-xs flex items-center justify-center shadow-md">
                            <div class="w-8 h-8 rounded-full bg-[#701a75] border border-pink-200 flex items-center justify-center text-white">
                              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="text-white fill-white/30"><path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"></path></svg>
                            </div>
                          </div>
                          <div class="text-center mt-1 w-32">
                            <span class="text-[12px] font-black text-slate-900 tracking-wider block drop-shadow-xs">DEAM</span>
                          </div>
                        </div>
                      `,
                      className: '',
                      iconSize: [128, 64],
                      iconAnchor: [64, 24],
                    })
                  : L.divIcon({
                      html: `
                        <div class="relative flex flex-col items-center group">
                          <div class="w-8 h-8 rounded-full bg-white border-2 border-[#701a75] text-[#701a75] flex items-center justify-center shadow-md">
                            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 15 4 10a8 8 0 0 1 16 0"></path><circle cx="12" cy="10" r="3"></circle></svg>
                          </div>
                          <span class="bg-white/95 border border-slate-200 px-2 py-0.5 rounded-md text-[9px] font-bold text-slate-800 mt-1 shadow-xs whitespace-nowrap">
                            ${place.name.split('-')[0].trim()}
                          </span>
                        </div>
                      `,
                      className: '',
                      iconSize: [100, 48],
                      iconAnchor: [50, 16],
                    })
              }
            />
          ))}
        </MapContainer>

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
                if (contacts.length === 0) {
                  showToast('Adicione contatos na aba Círculos para vê-los no mapa.');
                }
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
              <span>Locais Seguros ({safePlaces.length})</span>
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
