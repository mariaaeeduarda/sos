import React, { useState, useEffect, useRef } from 'react';
import { ShieldAlert, MapPin, Send, AlertTriangle, CheckCircle2, PhoneCall, VolumeX, Volume2, Mic, EyeOff, Radio, RefreshCw } from 'lucide-react';
import { EmergencyContact, PanicAlertLog } from '../types';

interface PanicButtonSectionProps {
  contacts: EmergencyContact[];
  onOpenContactsModal: () => void;
  onActivateDisguise: () => void;
}

export const PanicButtonSection: React.FC<PanicButtonSectionProps> = ({
  contacts,
  onOpenContactsModal,
  onActivateDisguise,
}) => {
  const [isActivating, setIsActivating] = useState(false);
  const [countdown, setCountdown] = useState<number | null>(null);
  const [activeAlert, setActiveAlert] = useState<PanicAlertLog | null>(null);
  // Helper key and function for local storage location caching
  const LOCAL_STORAGE_GPS_KEY = 'sos_mulher_accepted_gps_location';

  const loadSavedLocation = () => {
    try {
      const saved = localStorage.getItem(LOCAL_STORAGE_GPS_KEY);
      if (saved) {
        return JSON.parse(saved);
      }
    } catch {
      // ignore storage errors
    }
    return null;
  };

  const [gpsLocation, setGpsLocation] = useState<{
    lat: number;
    lng: number;
    accuracy: number;
    address?: string;
  } | null>(loadSavedLocation);

  const [gpsError, setGpsError] = useState<string | null>(null);
  const [isLoadingGps, setIsLoadingGps] = useState(false);
  const [isSilentMode, setIsSilentMode] = useState(true);
  const [isAudioRecording, setIsAudioRecording] = useState(false);
  const [stealthBlackout, setStealthBlackout] = useState(false);
  const [lastDispatchedMessage, setLastDispatchedMessage] = useState<string | null>(null);

  const countdownRef = useRef<any>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const isFetchingGpsRef = useRef(false);

  // Helper to update GPS state and write to localStorage
  const saveAndSetGpsLocation = (locData: { lat: number; lng: number; accuracy: number; address?: string }) => {
    setGpsLocation(locData);
    try {
      localStorage.setItem(LOCAL_STORAGE_GPS_KEY, JSON.stringify(locData));
    } catch {
      // ignore storage quota errors
    }
  };

  // Obtain GPS Location automatically on mount or refresh
  const getGpsPosition = (forceInteractive = false) => {
    if (isFetchingGpsRef.current) return;
    isFetchingGpsRef.current = true;

    const cachedLoc = loadSavedLocation();

    // Only show loading state if there's no saved location or user clicked refresh button explicitly
    if (!cachedLoc || forceInteractive) {
      setIsLoadingGps(true);
    }
    setGpsError(null);

    if (!navigator.geolocation) {
      if (!cachedLoc) {
        const fallback = {
          lat: -19.8758,
          lng: -44.9839,
          accuracy: 80,
          address: 'Nova Serrana, MG (Localização de referência)',
        };
        saveAndSetGpsLocation(fallback);
        setGpsError('Geolocalização não é suportada por este dispositivo.');
      }
      setIsLoadingGps(false);
      isFetchingGpsRef.current = false;
      return;
    }

    const handleSuccess = (pos: GeolocationPosition) => {
      const { latitude, longitude, accuracy } = pos.coords;
      const roundedAccuracy = Math.round(accuracy);

      const newLoc = {
        lat: latitude,
        lng: longitude,
        accuracy: roundedAccuracy,
        address: gpsLocation?.address || `Coordenadas: ${latitude.toFixed(4)}, ${longitude.toFixed(4)}`,
      };

      saveAndSetGpsLocation(newLoc);
      setIsLoadingGps(false);
      setGpsError(null);
      isFetchingGpsRef.current = false;

      // Fetch reverse geocode address via API without blocking UI
      fetch(`/api/geocode?lat=${latitude}&lng=${longitude}`)
        .then((res) => (res.ok ? res.json() : null))
        .then((data) => {
          if (data && data.display_name) {
            saveAndSetGpsLocation({
              ...newLoc,
              address: data.display_name,
            });
          }
        })
        .catch(() => {
          // ignore geocode error
        });
    };

    const handleError = (err: GeolocationPositionError) => {
      console.warn('Aviso ao obter localização GPS:', err);
      // If we already have a saved location from previous acceptance, DO NOT show error or overwrite!
      if (!cachedLoc) {
        const fallback = {
          lat: -19.8758,
          lng: -44.9839,
          accuracy: 80,
          address: 'Nova Serrana, MG (Localização de referência)',
        };
        saveAndSetGpsLocation(fallback);
        setGpsError('GPS indisponível. Usando localização aproximada de Nova Serrana.');
      } else {
        setGpsError(null);
      }
      setIsLoadingGps(false);
      isFetchingGpsRef.current = false;
    };

    // Single clean call using high maximumAge (5 minutes) so browser re-uses granted permission
    navigator.geolocation.getCurrentPosition(
      handleSuccess,
      handleError,
      {
        enableHighAccuracy: false,
        timeout: 8000,
        maximumAge: 300000, // 5 minutes cache
      }
    );
  };

  useEffect(() => {
    getGpsPosition();
  }, []);

  // Handle Panic Activation
  const startPanicTrigger = () => {
    if (activeAlert) return;

    // Fast 3-second silent countdown (user can tap to cancel if accidental)
    setIsActivating(true);
    setCountdown(3);

    countdownRef.current = setInterval(() => {
      setCountdown((prev) => {
        if (prev === null || prev <= 1) {
          clearInterval(countdownRef.current);
          dispatchEmergencyAlert();
          return null;
        }
        return prev - 1;
      });
    }, 1000);
  };

  const cancelPanicTrigger = () => {
    if (countdownRef.current) clearInterval(countdownRef.current);
    setIsActivating(false);
    setCountdown(null);
  };

  const dispatchEmergencyAlert = () => {
    setIsActivating(false);
    setCountdown(null);

    const lat = gpsLocation?.lat || -23.5505;
    const lng = gpsLocation?.lng || -46.6333;
    const mapUrl = `https://maps.google.com/?q=${lat},${lng}`;

    const newLog: PanicAlertLog = {
      id: Date.now().toString(),
      timestamp: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
      lat,
      lng,
      accuracy: gpsLocation?.accuracy || 30,
      address: gpsLocation?.address || 'Localização em tempo real obtida',
      mapUrl,
      contactsNotifiedCount: contacts.length,
      status: 'ACTIVE',
      isSilent: isSilentMode,
    };

    setActiveAlert(newLog);

    // Vibration pattern if supported
    if ('vibrate' in navigator && isSilentMode) {
      navigator.vibrate([100, 50, 100]);
    }

    // Try starting audio recording
    startAudioRecording();

    // Prepare text message for contacts
    const msgText = encodeURIComponent(
      `🚨 ALERTA DE EMERGÊNCIA (SOS MULHER) 🚨\nPreciso de ajuda urgente!\nMinha localização em tempo real:\n${mapUrl}\n` +
      (gpsLocation?.address ? `Endereço aprox: ${gpsLocation.address}` : '')
    );
    setLastDispatchedMessage(msgText);

    // Save alert to local history
    try {
      const existing = JSON.parse(localStorage.getItem('sos_panic_logs') || '[]');
      localStorage.setItem('sos_panic_logs', JSON.stringify([newLog, ...existing]));
    } catch {
      // ignore localstorage error
    }
  };

  // Audio recording helper
  const startAudioRecording = async () => {
    try {
      if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        mediaRecorderRef.current = new MediaRecorder(stream);
        audioChunksRef.current = [];

        mediaRecorderRef.current.ondataavailable = (event) => {
          if (event.data.size > 0) audioChunksRef.current.push(event.data);
        };

        mediaRecorderRef.current.start();
        setIsAudioRecording(true);
      }
    } catch (err) {
      console.warn('Gravação de áudio não autorizada ou indisponível', err);
    }
  };

  const stopAudioRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
      setIsAudioRecording(false);
    }
  };

  const resolveAlert = () => {
    stopAudioRecording();
    setActiveAlert(null);
    setStealthBlackout(false);
  };

  // Dispatch WhatsApp link to all contacts
  const openWhatsAppDispatch = () => {
    if (!lastDispatchedMessage) return;
    const primary = contacts.find((c) => c.isPrimary) || contacts[0];
    const phone = primary ? primary.phone.replace(/\D/g, '') : '';
    const waUrl = phone ? `https://wa.me/55${phone}?text=${lastDispatchedMessage}` : `https://wa.me/?text=${lastDispatchedMessage}`;
    window.open(waUrl, '_blank');
  };

  // Dispatch SMS direct link
  const openSMSDispatch = () => {
    if (!lastDispatchedMessage) return;
    const phones = contacts.map((c) => c.phone.replace(/\D/g, '')).join(',');
    const smsUrl = `sms:${phones}?body=${lastDispatchedMessage}`;
    window.open(smsUrl, '_self');
  };

  if (stealthBlackout) {
    return (
      <div 
        onClick={() => setStealthBlackout(false)}
        className="fixed inset-0 bg-black z-50 flex flex-col justify-between p-6 text-neutral-800 cursor-pointer select-none"
      >
        <div className="text-[10px] text-neutral-900">Alerta de emergência ativo em segundo plano...</div>
        <div className="text-center text-xs text-neutral-900">Toque 2 vezes na tela para reexibir o aplicativo</div>
        <div className="text-[10px] text-neutral-900 text-right">GPS Ativo</div>
      </div>
    );
  }

  return (
    <div className="bg-[#25162a] text-white rounded-3xl p-5 sm:p-6 shadow-2xl border border-white/5 relative overflow-hidden">
      {/* Background ambient glow */}
      <div className="absolute -right-12 -top-12 w-44 h-44 bg-pink-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -left-12 -bottom-12 w-44 h-44 bg-purple-500/10 rounded-full blur-3xl pointer-events-none" />

      {/* Header Bar */}
      <div className="flex items-center justify-between mb-4 relative z-10">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-pink-500/20 text-pink-300 rounded-2xl border border-pink-500/30">
            <Radio className="w-5 h-5 animate-pulse text-pink-400" />
          </div>
          <div>
            <h2 className="font-bold text-lg text-white leading-tight">Botão de Pânico Silencioso</h2>
            <p className="text-xs text-pink-200/60">Acionamento rápido com GPS e alerta aos contatos de Nova Serrana e região</p>
          </div>
        </div>

        {/* Silent toggle */}
        <button
          onClick={() => setIsSilentMode(!isSilentMode)}
          className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-medium transition ${
            isSilentMode
              ? 'bg-[#2d1b36] text-pink-300 border border-pink-500/30'
              : 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
          }`}
          title={isSilentMode ? 'Modo silencioso ativo (sem sons)' : 'Modo sonoro'}
        >
          {isSilentMode ? <VolumeX className="w-3.5 h-3.5 text-pink-400" /> : <Volume2 className="w-3.5 h-3.5 text-amber-400" />}
          <span>{isSilentMode ? 'Silencioso' : 'Sonoro'}</span>
        </button>
      </div>

      {/* GPS Status Pill */}
      <div className="bg-[#2d1b36] border border-white/5 rounded-2xl p-3 mb-5 flex items-center justify-between text-xs relative z-10">
        <div className="flex items-center gap-2 overflow-hidden">
          <MapPin className="w-4 h-4 text-pink-400 flex-shrink-0" />
          <div className="truncate">
            <span className="font-semibold text-white">GPS Atual: </span>
            {isLoadingGps ? (
              <span className="text-pink-300 animate-pulse">Obtendo sinal GPS...</span>
            ) : gpsLocation ? (
              <span className="text-pink-200/90 truncate">
                {gpsLocation.address || `${gpsLocation.lat.toFixed(4)}, ${gpsLocation.lng.toFixed(4)}`} (±{gpsLocation.accuracy}m)
              </span>
            ) : (
              <span className="text-amber-300">{gpsError || 'GPS desativado'}</span>
            )}
          </div>
        </div>
        <button
          onClick={() => getGpsPosition(true)}
          className="p-1.5 text-pink-300 hover:text-white transition flex-shrink-0"
          title="Atualizar GPS"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${isLoadingGps ? 'animate-spin' : ''}`} />
        </button>
      </div>

      {/* Main Panic Button Action Area */}
      {!activeAlert && !isActivating && (
        <div className="text-center my-4 relative z-10">
          <button
            onClick={startPanicTrigger}
            id="panic-main-btn"
            className="w-48 h-48 sm:w-56 sm:h-56 mx-auto rounded-full bg-gradient-to-tr from-rose-600 via-pink-600 to-rose-500 hover:from-rose-500 hover:to-pink-500 active:scale-95 text-white shadow-2xl shadow-rose-950/80 border-4 border-pink-400/40 flex flex-col items-center justify-center gap-2 transition-all duration-300 group cursor-pointer"
          >
            <ShieldAlert className="w-16 h-16 sm:w-20 sm:h-20 text-white drop-shadow-md group-hover:scale-110 transition-transform" />
            <span className="font-black text-xl sm:text-2xl tracking-wider text-white drop-shadow">
              PEDIR SOCORRO
            </span>
            <span className="text-[11px] font-medium text-pink-100 bg-black/30 px-3.5 py-1 rounded-full border border-pink-300/30">
              1-Clique Silencioso
            </span>
          </button>
          <p className="text-xs text-pink-200/60 mt-4">
            Dispara localização GPS aos seus {contacts.length} contatos salvos e aciona socorro
          </p>
        </div>
      )}

      {/* Countdown Active */}
      {isActivating && (
        <div className="text-center py-6 bg-rose-950/90 border border-rose-500/60 rounded-3xl p-6 relative z-10 animate-fade-in">
          <AlertTriangle className="w-12 h-12 text-rose-400 mx-auto mb-2 animate-bounce" />
          <h3 className="text-xl font-bold text-rose-100">DISPARANDO ALERTA EM...</h3>
          <div className="text-6xl font-black text-rose-400 my-4 font-mono">{countdown}</div>
          <p className="text-xs text-rose-200 mb-6">Obtendo GPS exato e notificando a rede de apoio</p>
          <button
            onClick={cancelPanicTrigger}
            className="bg-[#2d1b36] hover:bg-[#3a2245] text-white font-bold px-6 py-3 rounded-2xl border border-white/10 text-sm transition"
          >
            CANCELAR ACIONAMENTO
          </button>
        </div>
      )}

      {/* Alert Activated State */}
      {activeAlert && (
        <div className="bg-rose-950/90 border-2 border-rose-500/80 rounded-3xl p-5 relative z-10 space-y-4">
          <div className="flex items-center justify-between border-b border-rose-800/60 pb-3">
            <div className="flex items-center gap-2 text-rose-300 font-bold">
              <span className="w-3 h-3 bg-rose-500 rounded-full animate-ping" />
              <span>ALERTA DE PÂNICO ATIVO ({activeAlert.timestamp})</span>
            </div>
            {isAudioRecording && (
              <span className="flex items-center gap-1 text-[11px] bg-rose-900/80 text-rose-200 px-2 py-0.5 rounded-full border border-rose-500/40">
                <Mic className="w-3 h-3 text-rose-400 animate-pulse" /> Gravando Áudio
              </span>
            )}
          </div>

          <div className="bg-black/40 p-3.5 rounded-2xl text-xs space-y-1.5 text-pink-100">
            <div className="flex items-center justify-between">
              <span className="text-pink-300">Link do GPS Gerado:</span>
              <a
                href={activeAlert.mapUrl}
                target="_blank"
                rel="noreferrer"
                className="text-pink-300 underline font-mono text-[11px]"
              >
                Ver no Mapa
              </a>
            </div>
            <div className="text-[11px] text-pink-200/90 truncate">
              📍 {activeAlert.address}
            </div>
          </div>

          {/* Quick Dispatch Actions */}
          <div className="grid grid-cols-2 gap-3 pt-1">
            <button
              onClick={openWhatsAppDispatch}
              className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-3 px-4 rounded-2xl flex items-center justify-center gap-2 text-xs shadow-lg transition"
            >
              <Send className="w-4 h-4" /> Enviar WhatsApp
            </button>
            <button
              onClick={openSMSDispatch}
              className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-3 px-4 rounded-2xl flex items-center justify-center gap-2 text-xs shadow-lg transition"
            >
              <PhoneCall className="w-4 h-4" /> Enviar SMS Direct
            </button>
          </div>

          <div className="flex items-center justify-between gap-2 pt-2 border-t border-rose-900/60">
            <button
              onClick={() => setStealthBlackout(true)}
              className="flex-1 bg-[#2d1b36] hover:bg-[#3a2245] text-pink-200 font-medium py-2.5 rounded-2xl text-xs flex items-center justify-center gap-1.5 border border-white/10"
            >
              <EyeOff className="w-3.5 h-3.5" /> Tela Apagada (Disfarce)
            </button>
            <button
              onClick={resolveAlert}
              className="bg-rose-900/60 hover:bg-rose-800 text-rose-200 font-bold py-2.5 px-4 rounded-2xl text-xs border border-rose-700/50"
            >
              Finalizar Alerta
            </button>
          </div>
        </div>
      )}

      {/* Trusted Contacts Sub-bar */}
      <div className="mt-5 pt-4 border-t border-white/5 flex items-center justify-between text-xs relative z-10">
        <div className="flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-pink-400" />
          <span className="text-pink-200/70">
            Contatos de Confiança ({contacts.length}):{' '}
            <strong className="text-white font-semibold">
              {contacts.length > 0 ? contacts.map((c) => c.name).join(', ') : 'Nenhum salvo'}
            </strong>
          </span>
        </div>
        <button
          onClick={onOpenContactsModal}
          className="text-pink-300 hover:text-white font-semibold underline text-xs"
        >
          {contacts.length > 0 ? 'Editar' : '+ Adicionar'}
        </button>
      </div>
    </div>
  );
};
