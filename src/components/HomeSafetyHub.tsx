import React, { useState, useEffect, useMemo } from 'react';
import {
  EmergencyContact,
  DisguiseMode,
  AppCustomization,
  CheckInRecord,
  SafetyJourney
} from '../types';
import { useDeviceLocation } from '../hooks/useDeviceLocation';
import { useDeviceBattery } from '../hooks/useDeviceBattery';
import { getAllSupportCenters, getNearestDelegacia, getDirectionsMapUrl } from '../services/supportCentersService';
import { ExactLocationModal } from './ExactLocationModal';
import { OnlineBoSection } from './OnlineBoSection';
import {
  Shield,
  ShieldAlert,
  AlertTriangle,
  MapPin,
  Battery,
  Users,
  Clock,
  Navigation,
  Phone,
  PhoneCall,
  Lock,
  Sparkles,
  Calculator,
  Utensils,
  Sun,
  FileText,
  CheckCircle2,
  Bell,
  X,
  Play,
  Check,
  ChevronRight,
  ExternalLink,
  RefreshCw
} from 'lucide-react';

interface HomeSafetyHubProps {
  onActivateDisguise: (mode: DisguiseMode) => void;
  onNavigateTab: (tab: any) => void;
  onOpenAi: (topic?: string) => void;
  contacts: EmergencyContact[];
  customization: AppCustomization;
  onTriggerPanic: () => void;
}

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

  // Safety Journey State
  const [activeJourney, setActiveJourney] = useState<SafetyJourney | null>(() => {
    try {
      const saved = localStorage.getItem('sos_active_journey');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [showCheckInModal, setShowCheckInModal] = useState(false);
  const [showNotificationsModal, setShowNotificationsModal] = useState(false);
  const [showLocationModal, setShowLocationModal] = useState(false);
  const [selectedDestination, setSelectedDestination] = useState('Casa 🏠');
  const [journeyMinutes, setJourneyMinutes] = useState(20);
  const [remainingSeconds, setRemainingSeconds] = useState<number | null>(null);

  // Quick Nearest Center calculation (DEAM Delegacia via precise GPS)
  const nearestPlace = useMemo(() => {
    return getNearestDelegacia(location.lat, location.lng);
  }, [location.lat, location.lng]);

  useEffect(() => {
    let interval: any = null;
    if (activeJourney && activeJourney.isActive) {
      const arrival = new Date(activeJourney.estimatedArrival).getTime();
      interval = setInterval(() => {
        const diff = Math.max(0, Math.floor((arrival - Date.now()) / 1000));
        setRemainingSeconds(diff);
        if (diff <= 0) {
          clearInterval(interval);
        }
      }, 1000);
    } else {
      setRemainingSeconds(null);
    }
    return () => clearInterval(interval);
  }, [activeJourney]);

  const startJourney = (dest: string, mins: number) => {
    const arrivalDate = new Date(Date.now() + mins * 60 * 1000);
    const newJourney: SafetyJourney = {
      id: Date.now().toString(),
      startTime: new Date().toISOString(),
      estimatedArrival: arrivalDate.toISOString(),
      durationMinutes: mins,
      destination: dest,
      isActive: true,
      batteryLevel: battery.level,
      sharedWithContacts: contacts.map((c) => c.name),
    };
    setActiveJourney(newJourney);
    try {
      localStorage.setItem('sos_active_journey', JSON.stringify(newJourney));
    } catch {}
    setShowCheckInModal(false);
  };

  const finishJourney = () => {
    setActiveJourney(null);
    localStorage.removeItem('sos_active_journey');
  };

  return (
    <div className="space-y-4 pb-4 px-4 pt-[max(0.75rem,env(safe-area-inset-top,8px))] max-w-md sm:max-w-2xl mx-auto w-full">
      {/* 1. TOP GPS & STATUS HUB */}
      <div className="bg-white/95 backdrop-blur-md rounded-3xl p-3 sm:p-3.5 border border-pink-100 shadow-sm space-y-2.5">
        {/* Top Status Indicators Row */}
        <div className="flex items-center justify-between text-xs gap-2">
          <div className="flex items-center gap-2 flex-wrap min-w-0">
            <div className="flex items-center gap-1.5 bg-emerald-50 text-emerald-700 font-extrabold px-2.5 py-1 rounded-full border border-emerald-200 shrink-0">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
              <span className="text-[11px]">Proteção Ativa</span>
            </div>

            <div className="flex items-center gap-1 text-[10px] font-black uppercase text-purple-700 bg-purple-50 px-2.5 py-1 rounded-full border border-purple-200 shrink-0">
              <Navigation className="w-3 h-3 text-[#701a75]" />
              <span>GPS Exato {location.accuracy !== null ? `(±${location.accuracy}m)` : ''}</span>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <div className="flex items-center gap-1 text-slate-600 font-bold bg-slate-50 px-2 py-1 rounded-xl border border-slate-200/80" title="Nível de Bateria">
              <Battery className="w-3.5 h-3.5 text-emerald-600" />
              <span className="text-[11px]">{battery.level}%</span>
            </div>

            <button
              onClick={() => location.refresh()}
              disabled={location.loading}
              className="p-1.5 text-slate-500 hover:text-[#701a75] hover:bg-purple-50 rounded-xl transition active:scale-95 touch-manipulation min-w-[34px] min-h-[34px] flex items-center justify-center border border-transparent hover:border-purple-200"
              title="Recalibrar sinal de GPS agora"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${location.loading ? 'animate-spin text-[#701a75]' : ''}`} />
            </button>

            <button
              onClick={() => setShowNotificationsModal(true)}
              className="relative p-1.5 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-xl touch-manipulation min-w-[34px] min-h-[34px] flex items-center justify-center"
              title="Avisos e Segurança"
            >
              <Bell className="w-4 h-4" />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-pink-600 rounded-full"></span>
            </button>
          </div>
        </div>

        {/* Prominent Exact Location Row (Tappable for full inspection modal) */}
        <div
          onClick={() => setShowLocationModal(true)}
          className="bg-gradient-to-r from-purple-50/90 via-pink-50/50 to-purple-50/40 hover:from-purple-100/90 hover:to-pink-100/70 border border-purple-200/70 rounded-2xl p-2.5 sm:p-3 flex items-center justify-between gap-2.5 cursor-pointer transition active:scale-[0.99] touch-manipulation group shadow-2xs"
          title="Toque para ver endereço completo, coordenadas e rotas"
        >
          <div className="flex items-center gap-2.5 min-w-0 flex-1">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#701a75] to-[#9d174d] text-white flex items-center justify-center shrink-0 shadow-xs group-hover:scale-105 transition">
              <MapPin className="w-4.5 h-4.5" />
            </div>

            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="text-[10px] font-black uppercase tracking-wider text-[#701a75]">
                  Localização Exata
                </span>
                {location.loading && (
                  <span className="text-[10px] font-bold text-purple-600 animate-pulse">
                    (sincronizando satélites...)
                  </span>
                )}
              </div>

              {/* Exact Street & Number or Full Address without aggressive truncation */}
              <h4 className="text-xs sm:text-sm font-black text-slate-900 leading-snug break-words">
                {location.street
                  ? `${location.street}${location.number ? `, nº ${location.number}` : ''}`
                  : location.address || 'Detectando localização exata...'}
              </h4>

              {/* Neighborhood, City - State and real-time coordinates */}
              <p className="text-[11px] text-slate-600 leading-tight truncate mt-0.5 font-medium">
                {location.neighborhood ? `${location.neighborhood} • ` : ''}
                {location.city ? `${location.city}${location.state ? ` - ${location.state}` : ''}` : ''}
                {location.lat && location.lng
                  ? ` • ${location.lat.toFixed(5)}, ${location.lng.toFixed(5)}`
                  : ''}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1 text-[#701a75] font-bold text-xs shrink-0 pl-1">
            <span className="text-[11px] font-extrabold hidden xs:inline">Ver Exata</span>
            <ChevronRight className="w-4 h-4 text-[#701a75] group-hover:translate-x-0.5 transition" />
          </div>
        </div>
      </div>

      {/* 2. HERO PANIC BUTTON BANNER */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#701a75] via-[#9d174d] to-[#e11d48] p-5 text-white shadow-lg shadow-pink-900/20">
        <div className="relative z-10 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-[11px] uppercase tracking-wider font-extrabold bg-white/20 px-2.5 py-0.5 rounded-full backdrop-blur-xs">
              Emergência Imediata
            </span>
            <div className="flex items-center gap-1 text-xs text-pink-100 font-medium">
              <Users className="w-3.5 h-3.5" />
              <span>{contacts.length} no Círculo</span>
            </div>
          </div>

          <div>
            <h2 className="text-xl font-black tracking-tight leading-tight">
              Precisa de ajuda agora?
            </h2>
            <p className="text-xs text-pink-100/90 mt-0.5">
              Toque no botão para enviar sua localização GPS ao vivo para sua rede de confiança.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-2 pt-1">
            <button
              onClick={onTriggerPanic}
              id="panic-main-btn"
              className="bg-white text-rose-700 font-black py-3 px-3 rounded-2xl text-xs flex items-center justify-center gap-2 shadow-md hover:bg-pink-50 active:scale-95 transition touch-manipulation min-h-[48px]"
            >
              <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
              <span className="truncate">BOTÃO DE PÂNICO</span>
            </button>

            <button
              onClick={() => onNavigateTab('SOS')}
              className="bg-black/25 hover:bg-black/35 text-white font-bold py-3 px-3 rounded-2xl text-xs flex items-center justify-center gap-2 border border-white/20 active:scale-95 transition touch-manipulation min-h-[48px]"
            >
              <PhoneCall className="w-4 h-4 shrink-0" />
              <span className="truncate">Ligar 190 / 180</span>
            </button>
          </div>
        </div>

        {/* Decorative background glow */}
        <div className="absolute -right-6 -bottom-6 w-32 h-32 bg-white/10 rounded-full blur-xl pointer-events-none"></div>
      </div>

      {/* 3. QUICK DISGUISE APPS BAR */}
      <div className="bg-white rounded-3xl p-4 border border-slate-200/80 shadow-xs space-y-2.5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <Lock className="w-4 h-4 text-[#701a75]" />
            <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wide">
              Modo Disfarce Imediato
            </h3>
          </div>
          <span className="text-[10px] text-slate-400 font-medium">1-toque para camuflar</span>
        </div>

        <div className="grid grid-cols-4 gap-2 text-center">
          <button
            onClick={() => onActivateDisguise('CALCULATOR')}
            className="flex flex-col items-center gap-1.5 p-2 rounded-2xl hover:bg-slate-50 border border-slate-100 transition active:scale-95"
          >
            <div className="w-11 h-11 rounded-2xl bg-amber-50 text-amber-700 flex items-center justify-center shadow-xs">
              <Calculator className="w-5 h-5" />
            </div>
            <span className="text-[11px] font-bold text-slate-700">Calculadora</span>
          </button>

          <button
            onClick={() => onActivateDisguise('RECIPES')}
            className="flex flex-col items-center gap-1.5 p-2 rounded-2xl hover:bg-slate-50 border border-slate-100 transition active:scale-95"
          >
            <div className="w-11 h-11 rounded-2xl bg-emerald-50 text-emerald-700 flex items-center justify-center shadow-xs">
              <Utensils className="w-5 h-5" />
            </div>
            <span className="text-[11px] font-bold text-slate-700">Receitas</span>
          </button>

          <button
            onClick={() => onActivateDisguise('WEATHER')}
            className="flex flex-col items-center gap-1.5 p-2 rounded-2xl hover:bg-slate-50 border border-slate-100 transition active:scale-95"
          >
            <div className="w-11 h-11 rounded-2xl bg-sky-50 text-sky-700 flex items-center justify-center shadow-xs">
              <Sun className="w-5 h-5" />
            </div>
            <span className="text-[11px] font-bold text-slate-700">Clima</span>
          </button>

          <button
            onClick={() => onActivateDisguise('NOTES')}
            className="flex flex-col items-center gap-1.5 p-2 rounded-2xl hover:bg-slate-50 border border-slate-100 transition active:scale-95"
          >
            <div className="w-11 h-11 rounded-2xl bg-purple-50 text-purple-700 flex items-center justify-center shadow-xs">
              <FileText className="w-5 h-5" />
            </div>
            <span className="text-[11px] font-bold text-slate-700">Notas</span>
          </button>
        </div>
      </div>

      {/* 4. SAFE JOURNEY / CHECK-IN TRACKER */}
      {activeJourney && activeJourney.isActive ? (
        <div className="bg-gradient-to-r from-emerald-600 to-teal-700 text-white rounded-3xl p-4 shadow-md space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center">
                <Navigation className="w-4 h-4 text-white animate-spin" />
              </div>
              <div>
                <h4 className="text-xs font-black uppercase tracking-wider text-emerald-100">
                  Trajeto Seguro em Andamento
                </h4>
                <div className="text-sm font-extrabold">{activeJourney.destination}</div>
              </div>
            </div>

            <div className="text-right">
              <div className="text-[10px] text-emerald-200">Tempo restante</div>
              <div className="text-lg font-mono font-bold">
                {remainingSeconds !== null
                  ? `${Math.floor(remainingSeconds / 60)}:${(remainingSeconds % 60)
                      .toString()
                      .padStart(2, '0')}`
                  : '--:--'}
              </div>
            </div>
          </div>

          <button
            onClick={finishJourney}
            className="w-full bg-white text-emerald-800 hover:bg-emerald-50 font-bold py-2.5 px-4 rounded-2xl text-xs flex items-center justify-center gap-2 shadow-xs transition"
          >
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            <span>Cheguei em Segurança (Encerrar Trajeto)</span>
          </button>
        </div>
      ) : (
        <div
          onClick={() => setShowCheckInModal(true)}
          className="bg-white rounded-3xl p-4 border border-slate-200/80 shadow-xs cursor-pointer hover:border-pink-300 transition flex items-center justify-between"
        >
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-pink-50 text-[#701a75] flex items-center justify-center shadow-xs">
              <Clock className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-xs font-bold text-slate-900">
                Iniciar Trajeto Seguro (Check-in)
              </h4>
              <p className="text-[11px] text-slate-500">
                Avise seu círculo ao sair e seja monitorada pelo tempo estimado.
              </p>
            </div>
          </div>
          <ChevronRight className="w-5 h-5 text-slate-400" />
        </div>
      )}

      {/* 5. NEAREST SUPPORT CENTER CARD */}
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
            Ver Delegacias →
          </button>
        </div>

        {nearestPlace ? (
          <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-100 space-y-2">
            <div className="flex items-start justify-between">
              <div>
                <span className="text-[10px] font-bold text-[#831843] bg-pink-100 px-2 py-0.5 rounded-full">
                  {nearestPlace.category === 'DEAM' ? 'Delegacia da Mulher (DEAM)' : 'Centro de Referência'}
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
                className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2.5 px-3 rounded-2xl text-xs flex items-center justify-center gap-1.5 shadow-xs transition active:scale-95 touch-manipulation min-h-[44px]"
              >
                <Phone className="w-4 h-4 shrink-0" />
                <span className="truncate">Ligar {nearestPlace.phone}</span>
              </a>
              <a
                href={nearestPlace.mapsUrl || getDirectionsMapUrl(nearestPlace.lat, nearestPlace.lng, nearestPlace.name)}
                target="_blank"
                rel="noopener noreferrer"
                className="bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 font-bold py-2.5 px-3 rounded-2xl text-xs flex items-center justify-center gap-1.5 transition active:scale-95 touch-manipulation min-h-[44px]"
                title="Abrir rota no aplicativo de mapas (Google Maps)"
              >
                <Navigation className="w-4 h-4 text-[#701a75] shrink-0" />
                <span className="truncate">Como Chegar</span>
              </a>
            </div>
          </div>
        ) : (
          <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-3 text-center sm:text-left">
            <div className="flex items-center gap-2.5 text-xs text-slate-600">
              <div className="w-8 h-8 rounded-full bg-purple-100 text-[#701a75] flex items-center justify-center shrink-0">
                <MapPin className="w-4 h-4" />
              </div>
              <p className="text-[11px] leading-tight text-slate-600">
                {location.loading
                  ? 'Identificando sua localização para calcular a delegacia mais próxima...'
                  : 'Ative o GPS para calcular a delegacia mais próxima de você.'}
              </p>
            </div>
            <button
              onClick={location.refresh}
              className="bg-white hover:bg-pink-50 border border-purple-200 text-[#701a75] font-bold text-xs px-3 py-2 rounded-xl transition shadow-2xs whitespace-nowrap min-h-[36px] flex items-center gap-1.5"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${location.loading ? 'animate-spin' : ''}`} />
              <span>{location.loading ? 'Localizando...' : 'Ativar GPS'}</span>
            </button>
          </div>
        )}
      </div>

      {/* 5.1 BOLETIM DE OCORRÊNCIA ONLINE AUTOMÁTICO (POR LOCALIZAÇÃO GPS) */}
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

      {/* 6. AI LEGAL GUIDANCE BUTTON */}
      <div
        onClick={() => onOpenAi('Como solicitar medida protetiva de urgência?')}
        className="bg-gradient-to-r from-purple-50 via-pink-50 to-amber-50 rounded-3xl p-4 border border-purple-100 shadow-xs cursor-pointer hover:border-purple-300 transition flex items-center justify-between"
      >
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-[#701a75] to-[#db2777] text-white flex items-center justify-center shadow-xs">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <h4 className="text-xs font-extrabold text-slate-900">
              Assistente Virtual Confidencial
            </h4>
            <p className="text-[11px] text-slate-600">
              Tire dúvidas anônimas sobre a Lei Maria da Penha e seus direitos.
            </p>
          </div>
        </div>
        <ChevronRight className="w-5 h-5 text-slate-400" />
      </div>

      {/* 7. CHECK-IN MODAL */}
      {showCheckInModal && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-5 max-w-sm w-full shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Clock className="w-5 h-5 text-[#701a75]" />
                <h3 className="font-bold text-sm text-slate-900">Iniciar Check-in de Trajeto</h3>
              </div>
              <button
                onClick={() => setShowCheckInModal(false)}
                className="p-1 text-slate-400 hover:text-slate-600"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1.5">
                  Para onde você está indo?
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {['Casa 🏠', 'Trabalho 💼', 'Faculdade 🎓', 'Academia 🏃‍♀️', 'Outro 📍'].map(
                    (dest) => (
                      <button
                        key={dest}
                        onClick={() => setSelectedDestination(dest)}
                        className={`py-2 px-3 rounded-2xl text-xs font-bold border transition ${
                          selectedDestination === dest
                            ? 'bg-pink-100 border-pink-400 text-[#701a75]'
                            : 'bg-slate-50 border-slate-200 text-slate-700'
                        }`}
                      >
                        {dest}
                      </button>
                    )
                  )}
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs mb-1.5 font-bold">
                  <span className="text-slate-700">Tempo estimado:</span>
                  <span className="text-[#db2777]">{journeyMinutes} minutos</span>
                </div>
                <div className="flex gap-2">
                  {[10, 20, 30, 45, 60].map((m) => (
                    <button
                      key={m}
                      onClick={() => setJourneyMinutes(m)}
                      className={`flex-1 py-1.5 rounded-xl text-xs font-bold transition ${
                        journeyMinutes === m
                          ? 'bg-[#701a75] text-white'
                          : 'bg-slate-100 text-slate-700'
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
              className="w-full bg-gradient-to-r from-[#701a75] to-[#db2777] text-white font-bold py-3 rounded-2xl text-xs shadow-md"
            >
              Iniciar Trajeto Seguro
            </button>
          </div>
        </div>
      )}

      {/* 8. NOTIFICATIONS MODAL */}
      {showNotificationsModal && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-5 max-w-sm w-full shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Bell className="w-5 h-5 text-[#701a75]" />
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
                  <CheckCircle2 className="w-3.5 h-3.5" /> GPS em Alta Precisão
                </div>
                <p className="text-slate-600 mt-1">
                  Seu sinal de localização está ativo e pronto para transmissão de emergência.
                </p>
              </div>

              <div className="bg-slate-50 p-3 rounded-2xl border border-slate-200">
                <div className="font-bold text-[#701a75] flex items-center gap-1">
                  <Users className="w-3.5 h-3.5" /> Rede de Contatos
                </div>
                <p className="text-slate-600 mt-1">
                  {contacts.length} contatos de confiança autorizados a receber seus alertas.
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

      {/* 9. EXACT LOCATION MODAL */}
      <ExactLocationModal
        isOpen={showLocationModal}
        onClose={() => setShowLocationModal(false)}
        location={location}
      />
    </div>
  );
};
