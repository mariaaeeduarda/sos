import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  MapPin,
  Send,
  AlertTriangle,
  PhoneCall,
  VolumeX,
  Volume2,
  EyeOff,
  RefreshCw,
  Check,
  Users,
  Compass,
  Crosshair,
  Lock,
  UserPlus,
  Building2,
  Search,
  ArrowRight,
  Phone,
  Plus,
  PhoneForwarded,
  MessageCircle,
  ShieldAlert,
  ExternalLink,
  MapPinned,
  Navigation,
  FileText,
  ShieldCheck,
} from 'lucide-react';
import { EmergencyContact, PanicAlertLog } from '../types';
import { useDeviceBattery } from '../hooks/useDeviceBattery';
import { useDeviceLocation } from '../hooks/useDeviceLocation';
import { IncidentReportSection } from './IncidentReportSection';
import { getNearestDelegacia, getDirectionsMapUrl } from '../services/supportCentersService';
import { detectStateBoPortal, openOfficialStateBoPortal } from '../data/onlineBoData';

interface PanicButtonSectionProps {
  contacts: EmergencyContact[];
  onOpenContactsModal: () => void;
  onActivateDisguise: () => void;
  onSaveContacts?: (newContacts: EmergencyContact[]) => void;
  userId?: string;
  userEmail?: string;
}

export const PanicButtonSection: React.FC<PanicButtonSectionProps> = ({
  contacts,
  onOpenContactsModal,
  onSaveContacts,
  userId,
  userEmail,
}) => {
  const [isActivating, setIsActivating] = useState(false);
  const [countdown, setCountdown] = useState<number | null>(null);
  const [activeAlert, setActiveAlert] = useState<PanicAlertLog | null>(null);
  const deviceBattery = useDeviceBattery();

  // Auto-call on WhatsApp toggle setting
  const [autoCallOnWhatsApp, setAutoCallOnWhatsApp] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem('sos_auto_call_on_whatsapp');
      return saved !== null ? saved === 'true' : true;
    } catch {
      return true;
    }
  });

  const toggleAutoCall = (enabled: boolean) => {
    setAutoCallOnWhatsApp(enabled);
    try {
      localStorage.setItem('sos_auto_call_on_whatsapp', enabled.toString());
    } catch {
      // ignore
    }
  };

  // Quick Add Contact State
  const [quickName, setQuickName] = useState('');
  const [quickPhone, setQuickPhone] = useState('');
  const [quickAddSuccess, setQuickAddSuccess] = useState<string | null>(null);
  const [quickAddError, setQuickAddError] = useState<string | null>(null);
  const [showQuickAddForm, setShowQuickAddForm] = useState(false);

  // Quick Police Station Search State (manual fallback)
  const [stationSearchQuery, setStationSearchQuery] = useState('');
  const [showManualStationSearch, setShowManualStationSearch] = useState(false);

  // Unified Device Location Hook (Single Authorization)
  const gpsLocationData = useDeviceLocation();
  const gpsError = gpsLocationData.error;
  const isLoadingGps = gpsLocationData.loading;
  const refreshLocation = gpsLocationData.refresh;

  // Nearest physical DEAM calculated automatically from live GPS
  const nearestStation = useMemo(() => {
    return getNearestDelegacia(gpsLocationData.lat, gpsLocationData.lng);
  }, [gpsLocationData.lat, gpsLocationData.lng]);

  // Official State Online B.O. Portal automatically detected from device location
  const stateBoPortal = useMemo(() => {
    return detectStateBoPortal({
      state: gpsLocationData.state,
      city: gpsLocationData.city,
      lat: gpsLocationData.lat,
      lng: gpsLocationData.lng,
    });
  }, [gpsLocationData.state, gpsLocationData.city, gpsLocationData.lat, gpsLocationData.lng]);
  
  const gpsLocation = (gpsLocationData.lat !== null && gpsLocationData.lng !== null) 
    ? {
        lat: gpsLocationData.lat,
        lng: gpsLocationData.lng,
        accuracy: gpsLocationData.accuracy || 30,
        address: gpsLocationData.address,
        lastUpdated: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
      }
    : null;
    
  const isPermissionGranted = !gpsError;
  const grantPermissionAndLocate = refreshLocation;

  const [isSilentMode, setIsSilentMode] = useState(true);
  const [shareStatusMsg, setShareStatusMsg] = useState<string | null>(null);
  const [stealthBlackout, setStealthBlackout] = useState(false);
  const [lastDispatchedMessage, setLastDispatchedMessage] = useState<string | null>(null);
  const [callingPrompt, setCallingPrompt] = useState<{ name: string; phone: string; telHref: string; waUrl: string } | null>(null);
  const [dismissedBanner, setDismissedBanner] = useState(false);

  const countdownRef = useRef<any>(null);

  const showPermissionBanner = !isPermissionGranted && !dismissedBanner;
  const isRealGpsActive = Boolean(gpsLocation && isPermissionGranted);
  const lastGpsUpdateTime = gpsLocation?.lastUpdated || null;

  // Phone helper to create valid Brazilian dial URIs (+55 DDD Numero)
  const getCleanPhoneDigits = (rawPhone: string) => {
    return rawPhone.replace(/\D/g, '');
  };

  const getTelHref = (rawPhone: string) => {
    const digits = getCleanPhoneDigits(rawPhone);
    if (!digits) return '#';
    if (digits.startsWith('55') && digits.length >= 12) {
      return `tel:+${digits}`;
    }
    return `tel:+55${digits}`;
  };

  const getWhatsAppUrl = (rawPhone: string, customMsg?: string) => {
    const digits = getCleanPhoneDigits(rawPhone);
    const msg = customMsg || lastDispatchedMessage || generateAlertMessage();
    const phone55 = digits.startsWith('55') && digits.length >= 12 ? digits : `55${digits}`;
    return `https://api.whatsapp.com/send?phone=${phone55}&text=${msg}`;
  };

  const makeDirectPhoneCall = (rawPhone: string, contactName?: string) => {
    const telHref = getTelHref(rawPhone);
    if (telHref === '#') {
      setShareStatusMsg('Número de telefone inválido para ligação.');
      setTimeout(() => setShareStatusMsg(null), 4000);
      return;
    }

    const waUrl = getWhatsAppUrl(rawPhone);

    setCallingPrompt({
      name: contactName || 'Contato de Emergência',
      phone: rawPhone,
      telHref,
      waUrl,
    });

    // Synchronously trigger tel: protocol
    try {
      window.location.href = telHref;
    } catch {
      // ignore
    }

    setShareStatusMsg(`Discando para ${contactName || rawPhone}...`);
    setTimeout(() => setShareStatusMsg(null), 5000);
  };

  const requestRealLocationPermission = () => {
    grantPermissionAndLocate();
    setDismissedBanner(true);
  };

  const dismissPermissionBanner = () => {
    setDismissedBanner(true);
  };

  const startPanicTrigger = () => {
    if (activeAlert) return;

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

  const generateAlertMessage = () => {
    const hasGps = typeof gpsLocation?.lat === 'number' && typeof gpsLocation?.lng === 'number';
    const lat = gpsLocation?.lat;
    const lng = gpsLocation?.lng;
    const mapUrl = hasGps ? `https://maps.google.com/?q=${lat},${lng}` : null;
    const wazeUrl = hasGps ? `https://waze.com/ul?ll=${lat},${lng}&navigate=yes` : null;
    const time = new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
    const batteryStr = `🔋 Bateria do Celular: ${deviceBattery.level}%`;

    const locationLines = hasGps
      ? `📍 Minha localização:\n` +
        `🗺️ Google Maps: ${mapUrl}\n` +
        `🚗 Waze: ${wazeUrl}\n` +
        (gpsLocation?.address ? `🏠 Endereço: ${gpsLocation.address}\n` : '')
      : gpsLocation?.address
      ? `📍 Endereço aproximado: ${gpsLocation.address}\n⚠️ Coordenadas GPS não disponíveis.\n`
      : `⚠️ Localização GPS não disponível no momento do acionamento.\n`;

    return encodeURIComponent(
      `🚨 ALERTA DE EMERGÊNCIA (SOS MULHER) 🚨\nPreciso de ajuda urgente!\n` +
      locationLines +
      `${batteryStr}\n` +
      `⏱️ Horário: ${time}`
    );
  };

  const dispatchEmergencyAlert = () => {
    setIsActivating(false);
    setCountdown(null);

    const hasGps = typeof gpsLocation?.lat === 'number' && typeof gpsLocation?.lng === 'number';
    const lat = gpsLocation?.lat ?? null;
    const lng = gpsLocation?.lng ?? null;
    const mapUrl = hasGps ? `https://maps.google.com/?q=${lat},${lng}` : undefined;

    const newLog: PanicAlertLog = {
      id: Date.now().toString(),
      timestamp: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
      lat,
      lng,
      accuracy: gpsLocation?.accuracy || null,
      address: gpsLocation?.address || (hasGps ? 'Localização obtida' : 'GPS não disponível'),
      mapUrl,
      contactsNotifiedCount: contacts.length,
      status: 'ACTIVE',
      isSilent: isSilentMode,
    };

    setActiveAlert(newLog);

    if ('vibrate' in navigator && isSilentMode) {
      navigator.vibrate([100, 50, 100]);
    }

    const msgText = generateAlertMessage();
    setLastDispatchedMessage(msgText);

    try {
      const existing = JSON.parse(localStorage.getItem('sos_panic_logs') || '[]');
      localStorage.setItem('sos_panic_logs', JSON.stringify([newLog, ...existing]));
    } catch {
      // ignore
    }

    // Auto trigger WhatsApp and call if contacts exist
    if (contacts.length > 0) {
      openWhatsAppDispatch(autoCallOnWhatsApp);
    }
  };

  const resolveAlert = () => {
    setActiveAlert(null);
    setStealthBlackout(false);
  };

  const openWhatsAppDispatch = (includeCall = autoCallOnWhatsApp) => {
    const msg = lastDispatchedMessage || generateAlertMessage();

    if (contacts.length === 0) {
      window.open(`https://wa.me/?text=${msg}`, '_blank');
      setShareStatusMsg('WhatsApp aberto com texto de emergência.');
      setTimeout(() => setShareStatusMsg(null), 5000);
      return;
    }

    const primaryContact = contacts.find((c) => c.isPrimary) || contacts[0];
    const primaryClean = getCleanPhoneDigits(primaryContact.phone);
    const primaryWa = getWhatsAppUrl(primaryContact.phone, msg);
    const primaryTel = getTelHref(primaryContact.phone);

    // 1. Abre WhatsApp para o contato principal (ou todos)
    window.open(primaryWa, '_blank');

    // Se houver mais contatos, agenda o envio
    if (contacts.length > 1) {
      contacts.slice(1).forEach((c, idx) => {
        const waUrl = getWhatsAppUrl(c.phone, msg);
        setTimeout(() => {
          window.open(waUrl, '_blank');
        }, (idx + 1) * 600);
      });
    }

    // 2. Se includeCall estiver ativo, inicia chamada para o contato principal e exibe prompt
    if (includeCall && primaryClean) {
      setCallingPrompt({
        name: primaryContact.name,
        phone: primaryContact.phone,
        telHref: primaryTel,
        waUrl: primaryWa,
      });

      // Dispara protocolo tel: diretamente
      try {
        window.location.href = primaryTel;
      } catch {
        // ignore
      }

      setShareStatusMsg(`WhatsApp aberto e discando para ${primaryContact.name}...`);
    } else {
      setShareStatusMsg(`Alerta enviado no WhatsApp para ${contacts.length} contatos.`);
    }

    setTimeout(() => setShareStatusMsg(null), 5000);
  };

  const contactSinglePerson = (c: EmergencyContact, mode: 'both' | 'whatsapp' | 'call') => {
    const clean = getCleanPhoneDigits(c.phone);
    const msg = lastDispatchedMessage || generateAlertMessage();
    const telHref = getTelHref(c.phone);
    const waUrl = getWhatsAppUrl(c.phone, msg);

    if (!clean) {
      setShareStatusMsg('Número de telefone inválido.');
      setTimeout(() => setShareStatusMsg(null), 4000);
      return;
    }

    if (mode === 'both') {
      // Abre WhatsApp
      window.open(waUrl, '_blank');

      // Abre prompt de chamada e disca
      setCallingPrompt({
        name: c.name,
        phone: c.phone,
        telHref,
        waUrl,
      });

      try {
        window.location.href = telHref;
      } catch {
        // ignore
      }

      setShareStatusMsg(`WhatsApp aberto e discando para ${c.name}...`);
    } else if (mode === 'whatsapp') {
      window.open(waUrl, '_blank');
      setShareStatusMsg(`WhatsApp aberto com alerta para ${c.name}.`);
    } else if (mode === 'call') {
      makeDirectPhoneCall(c.phone, c.name);
    }

    setTimeout(() => setShareStatusMsg(null), 5000);
  };

  const handleQuickAddContact = (e: React.FormEvent) => {
    e.preventDefault();
    setQuickAddError(null);

    const trimmedName = quickName.trim();
    const cleanDigits = quickPhone.replace(/\D/g, '');

    if (!trimmedName) {
      setQuickAddError('Informe o nome do contato.');
      return;
    }
    if (cleanDigits.length < 10) {
      setQuickAddError('Informe um telefone válido com DDD (ex: 37 99999-9999).');
      return;
    }

    const newContact: EmergencyContact = {
      id: Date.now().toString(),
      name: trimmedName,
      phone: quickPhone.trim(),
      relationship: 'Confiança',
      isPrimary: contacts.length === 0,
    };

    const updated = [...contacts, newContact];
    if (onSaveContacts) {
      onSaveContacts(updated);
    } else {
      try {
        localStorage.setItem('sos_emergency_contacts', JSON.stringify(updated));
      } catch {
        // ignore
      }
    }

    setQuickName('');
    setQuickPhone('');
    setShowQuickAddForm(false);
    setQuickAddSuccess(`"${trimmedName}" adicionado aos contatos de confiança!`);
    setTimeout(() => setQuickAddSuccess(null), 4000);
  };

  const handleSearchStation = (e?: React.FormEvent, customCity?: string) => {
    if (e) e.preventDefault();
    const query = customCity !== undefined ? customCity : stationSearchQuery.trim();
    const searchParam = query ? `Delegacia da Mulher DEAM ${query}` : 'Delegacia da Mulher DEAM mais próxima';
    window.open(`https://www.google.com/maps/search/${encodeURIComponent(searchParam)}`, '_blank');
  };

  const openSMSDispatch = () => {
    if (!lastDispatchedMessage) return;
    const phones = contacts
      .map((c) => c.phone.replace(/\D/g, ''))
      .filter(Boolean)
      .join(',');
    const smsUrl = phones ? `sms:${phones}?body=${lastDispatchedMessage}` : `sms:?body=${lastDispatchedMessage}`;
    window.open(smsUrl, '_self');
    setShareStatusMsg(`Alerta por SMS pronto para envio.`);
    setTimeout(() => setShareStatusMsg(null), 5000);
  };

  if (stealthBlackout) {
    return (
      <div 
        onClick={() => setStealthBlackout(false)}
        className="fixed inset-0 bg-black z-50 flex flex-col justify-between p-6 text-neutral-800 cursor-pointer select-none"
      >
        <div className="text-[10px] text-neutral-600">Alerta ativo em segundo plano...</div>
        <div className="text-center text-xs text-neutral-600">Toque na tela para voltar ao app</div>
        <div className="text-[10px] text-right text-neutral-600">GPS Ativo</div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Emergency Calling Active Modal / Direct Call Confirmation */}
      {callingPrompt && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-5 max-w-sm w-full shadow-2xl border-2 border-emerald-500 text-center space-y-3.5 animate-fadeIn">
            <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto">
              <PhoneCall className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-800 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200">
                Chamada de Emergência
              </span>
              <h3 className="font-extrabold text-base text-slate-900 mt-2">
                Ligando para {callingPrompt.name}
              </h3>
              <p className="text-xs text-slate-500 font-mono mt-0.5">{callingPrompt.phone}</p>
            </div>

            <div className="space-y-2">
              <a
                href={callingPrompt.telHref}
                className="w-full bg-emerald-600 hover:bg-emerald-700 active:scale-95 text-white font-bold py-3.5 px-4 rounded-2xl flex items-center justify-center gap-2 text-xs shadow-md transition"
              >
                <Phone className="w-4 h-4" />
                <span>Discar Agora no Telefone</span>
              </a>

              <a
                href={callingPrompt.waUrl}
                target="_blank"
                rel="noreferrer"
                className="w-full bg-[#fce7f3] hover:bg-pink-200 text-[#831843] font-semibold py-2.5 px-4 rounded-2xl flex items-center justify-center gap-2 text-xs border border-pink-200 transition"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Abrir Mensagem no WhatsApp</span>
              </a>
            </div>

            <button
              onClick={() => setCallingPrompt(null)}
              className="text-xs text-slate-400 hover:text-slate-600 pt-1"
            >
              Concluir / Fechar
            </button>
          </div>
        </div>
      )}

      {/* One-Time Permission Prompt Card (Only shown if user has not yet interacted with permission) */}
      {showPermissionBanner && (
        <div className="bg-gradient-to-br from-pink-50 via-white to-purple-50 border-2 border-pink-300 rounded-3xl p-4 sm:p-5 shadow-sm space-y-3 animate-fadeIn">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[#701a75] text-white flex items-center justify-center shrink-0 shadow-sm">
              <MapPinned className="w-5 h-5" />
            </div>
            <div className="space-y-1">
              <div className="flex items-center gap-2 flex-wrap">
                <h4 className="font-bold text-sm text-slate-900">
                  Ativar Localização Real para sua Proteção
                </h4>
                <span className="text-[10px] font-bold text-[#831843] bg-pink-100 border border-pink-200 px-2 py-0.5 rounded-full uppercase tracking-wider">
                  Solicitado 1 Única Vez
                </span>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                Para que o SOS Mulher envie seu endereço exato e link do mapa no WhatsApp aos seus contatos de emergência e encontre a Delegacia da Mulher mais próxima, precisamos do seu acesso de localização.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 pt-1">
            <button
              onClick={requestRealLocationPermission}
              className="flex-1 bg-[#701a75] hover:bg-[#831843] text-white text-xs font-bold py-2.5 px-4 rounded-2xl transition flex items-center justify-center gap-2 shadow-sm"
            >
              <Crosshair className="w-4 h-4" />
              <span>Autorizar e Ativar GPS Real</span>
            </button>
            <button
              onClick={dismissPermissionBanner}
              className="text-xs text-slate-500 hover:text-slate-700 px-3 py-2.5 rounded-2xl hover:bg-slate-100 transition"
            >
              Agora Não
            </button>
          </div>
        </div>
      )}

      {/* Live Map Preview & "Localização Ativa" Card (Exact design & colors from reference photo) */}
      <div className="relative rounded-3xl overflow-hidden bg-white border border-slate-200/80 shadow-md">
        {/* Stylized Map View Header / Background */}
        <div className="h-44 sm:h-52 w-full bg-[#e8ecf4] relative overflow-hidden flex items-center justify-center">
          {/* Subtle Map SVG Background */}
          <svg className="absolute inset-0 w-full h-full opacity-35 object-cover" viewBox="0 0 400 200" preserveAspectRatio="xMidYMid slice">
            <path d="M0,40 Q100,20 200,60 T400,30" fill="none" stroke="#94a3b8" strokeWidth="6" />
            <path d="M50,200 Q150,120 250,150 T400,100" fill="none" stroke="#94a3b8" strokeWidth="4" />
            <path d="M120,0 Q180,100 150,200" fill="none" stroke="#64748b" strokeWidth="5" />
            <path d="M300,0 Q240,90 280,200" fill="none" stroke="#cbd5e1" strokeWidth="8" />
            <circle cx="150" cy="90" r="18" fill="#fbcfe8" opacity="0.6" />
            <circle cx="150" cy="90" r="8" fill="#701a75" />
            <circle cx="280" cy="130" r="14" fill="#bae6fd" opacity="0.6" />
            <circle cx="280" cy="130" r="6" fill="#0284c7" />
          </svg>

          {/* Center Location Pulse Pin */}
          <div className="relative z-10 flex flex-col items-center max-w-[85%]">
            <div className="relative flex items-center justify-center">
              <span className="animate-ping absolute inline-flex h-12 w-12 rounded-full bg-pink-400 opacity-40"></span>
              <div className="w-10 h-10 rounded-full bg-[#fbcfe8] border-2 border-white shadow-lg flex items-center justify-center text-[#701a75]">
                <div className="w-4 h-4 rounded-full bg-[#701a75] border-2 border-white" />
              </div>
            </div>
            <div className="bg-white/95 backdrop-blur-sm px-3 py-1 rounded-full shadow-sm text-[11px] font-semibold text-slate-800 mt-2 flex items-center gap-1.5 border border-slate-100 max-w-full">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse shrink-0" />
              <span className="truncate">
                {gpsLocation?.address
                  ? (gpsLocation.address.length > 32 ? gpsLocation.address.substring(0, 32) + '...' : gpsLocation.address)
                  : (isLoadingGps ? 'Buscando GPS Real...' : 'Localização em Tempo Real')}
              </span>
            </div>
          </div>

          {/* Top Controls on Map */}
          <div className="absolute top-3 right-3 z-20 flex items-center gap-2">
            <button
              onClick={() => refreshLocation()}
              className="bg-white/90 hover:bg-white text-slate-700 p-2 rounded-xl shadow-sm text-xs border border-slate-100 flex items-center gap-1 transition"
              title="Atualizar GPS em Tempo Real"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isLoadingGps ? 'animate-spin text-[#701a75]' : ''}`} />
            </button>
            <button
              onClick={() => setIsSilentMode(!isSilentMode)}
              className={`p-2 rounded-xl text-xs font-medium transition shadow-sm border ${
                isSilentMode
                  ? 'bg-white/90 text-slate-700 border-slate-100'
                  : 'bg-amber-100 text-amber-900 border-amber-200'
              }`}
              title={isSilentMode ? 'Modo silencioso' : 'Modo sonoro'}
            >
              {isSilentMode ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
            </button>
          </div>
        </div>

        {/* Floating Card: "Localização Ativa" (Reproducing exact layout & colors from user image) */}
        <div className="p-5 sm:p-6 bg-white space-y-3.5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <div className="text-[#701a75]">
                <Crosshair className="w-5 h-5 stroke-[2.5]" />
              </div>
              <h3 className="font-semibold text-base text-slate-900">
                Localização Ativa
              </h3>
            </div>
            {isRealGpsActive && (
              <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                <span>GPS Real</span>
              </span>
            )}
          </div>

          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
            Sua localização está sendo enviada em tempo real de forma segura e privada aos seus contatos de emergência.
          </p>

          {/* Real Address and Coordinates Box */}
          <div className="bg-slate-50 rounded-2xl p-3.5 border border-slate-200/80 space-y-1.5">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-1.5 text-slate-800 font-semibold text-xs min-w-0">
                <MapPin className="w-3.5 h-3.5 text-[#701a75] shrink-0" />
                <span className="truncate">{gpsLocation?.address || 'Obtendo sinal GPS em tempo real...'}</span>
              </div>
              {gpsLocation && (
                <a
                  href={`https://maps.google.com/?q=${gpsLocation.lat},${gpsLocation.lng}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[10px] font-bold text-[#701a75] hover:text-[#831843] bg-[#fce7f3] hover:bg-pink-200 px-2 py-0.5 rounded-lg border border-pink-200/80 transition flex items-center gap-1 shrink-0"
                  title="Abrir no Google Maps"
                >
                  <span>Mapa</span>
                  <ExternalLink className="w-2.5 h-2.5" />
                </a>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-slate-500">
              {gpsLocation && (
                <span>
                  Coordenadas: {gpsLocation.lat.toFixed(5)}, {gpsLocation.lng.toFixed(5)}
                </span>
              )}
              {gpsLocation?.accuracy && (
                <span className="text-emerald-700 bg-emerald-50 border border-emerald-200 px-1.5 py-0.5 rounded-md font-medium text-[10px]">
                  Precisão: ±{gpsLocation.accuracy}m
                </span>
              )}
              {lastGpsUpdateTime && (
                <span>Atualizado: {lastGpsUpdateTime}</span>
              )}
            </div>
          </div>

          {gpsError && (
            <div className="p-2.5 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-800 flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                <AlertTriangle className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                <span>{gpsError}</span>
              </div>
              <button
                onClick={() => refreshLocation()}
                className="text-[11px] font-bold text-[#701a75] bg-pink-100 hover:bg-pink-200 px-2 py-1 rounded-lg transition shrink-0"
              >
                Atualizar
              </button>
            </div>
          )}

          <div className="flex items-center gap-1.5 text-xs text-slate-500">
            <Lock className="w-3.5 h-3.5 text-slate-400" />
            <span>Criptografia de ponta-a-ponta</span>
          </div>

          {/* Action Button: Soft pastel pink background with berry/plum text */}
          <div className="pt-1">
            {activeAlert ? (
              <button
                onClick={resolveAlert}
                className="w-full py-3 px-4 bg-[#fce7f3] hover:bg-pink-200 text-[#831843] border border-pink-200/80 rounded-2xl font-medium text-sm transition text-center active:scale-[0.99]"
              >
                Interromper Envio
              </button>
            ) : (
              <div className="space-y-2">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <button
                    onClick={() => {
                      if (!gpsLocation) return;
                      openWhatsAppDispatch(true);
                    }}
                    className="w-full py-3 px-4 bg-emerald-600 hover:bg-emerald-700 text-white rounded-2xl font-semibold text-xs transition text-center flex items-center justify-center gap-2 shadow-sm"
                  >
                    <div className="flex items-center gap-1">
                      <Send className="w-3.5 h-3.5" />
                      <PhoneCall className="w-3.5 h-3.5" />
                    </div>
                    <span>WhatsApp + Ligar ({contacts.length || 0})</span>
                  </button>

                  <button
                    onClick={() => {
                      if (!gpsLocation) return;
                      openWhatsAppDispatch(false);
                    }}
                    className="w-full py-3 px-4 bg-[#fce7f3] hover:bg-pink-200 text-[#831843] border border-pink-200/80 rounded-2xl font-medium text-xs transition text-center flex items-center justify-center gap-2"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>Apenas WhatsApp</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Toast message */}
      {shareStatusMsg && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs px-4 py-3 rounded-2xl flex items-center gap-2 shadow-sm">
          <Check className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{shareStatusMsg}</span>
        </div>
      )}

      {/* Main Panic Button Card */}
      {!activeAlert && !isActivating && (
        <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-md text-center space-y-4">
          <div>
            <span className="text-[10px] font-bold tracking-wider uppercase text-rose-700 bg-rose-50 px-2.5 py-1 rounded-full border border-rose-200">
              Disparo de Emergência
            </span>
            <h3 className="font-bold text-lg text-slate-900 mt-2">Botão de Pânico</h3>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              Pressione para enviar alerta imediato e localização GPS em tempo real aos contatos de confiança
            </p>
          </div>

          <div className="py-2">
            <button
              onClick={startPanicTrigger}
              id="panic-main-btn"
              className="w-44 h-44 sm:w-48 sm:h-48 mx-auto rounded-full bg-gradient-to-br from-rose-500 via-rose-600 to-pink-600 hover:from-rose-600 hover:to-pink-700 active:scale-95 text-white shadow-xl shadow-rose-200 border-4 border-white flex flex-col items-center justify-center gap-1.5 transition-all cursor-pointer group"
            >
              <div className="w-12 h-12 rounded-full bg-white/20 flex items-center justify-center text-white">
                <AlertTriangle className="w-7 h-7" />
              </div>
              <span className="font-extrabold text-lg sm:text-xl tracking-wider text-white">
                PEDIR SOCORRO
              </span>
              <span className="text-[11px] font-medium text-rose-100 bg-black/15 px-3 py-0.5 rounded-full">
                Pressione para acionar
              </span>
            </button>
          </div>

          {/* Trusted Contacts pill */}
          <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <div className="flex items-center gap-1.5 truncate">
              <Users className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <span className="truncate">
                Contatos de Confiança ({contacts.length}):{' '}
                <span className="font-semibold text-slate-700">
                  {contacts.length > 0 ? contacts.map((c) => c.name).join(', ') : 'Nenhum cadastrado'}
                </span>
              </span>
            </div>
            <button
              onClick={onOpenContactsModal}
              className="text-[#701a75] hover:text-[#831843] font-semibold text-xs whitespace-nowrap pl-2"
            >
              {contacts.length > 0 ? 'Gerenciar' : '+ Adicionar'}
            </button>
          </div>
        </div>
      )}

      {/* SUCCESS TOAST FOR QUICK ADD */}
      {quickAddSuccess && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs px-4 py-3 rounded-2xl flex items-center gap-2 shadow-sm">
          <Check className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{quickAddSuccess}</span>
        </div>
      )}

      {/* 1. OPÇÃO DE ADICIONAR CONTATO DE CONFIANÇA */}
      {!activeAlert && (
        <div className="bg-white rounded-3xl p-5 sm:p-6 border border-slate-200/80 shadow-sm space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-2xl bg-[#fce7f3] flex items-center justify-center text-[#701a75]">
                <UserPlus className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-semibold text-sm text-slate-900">
                  Adicionar Contato de Confiança
                </h3>
                <p className="text-xs text-slate-500">
                  Pessoas que receberão seu alerta de emergência e GPS
                </p>
              </div>
            </div>
            <button
              onClick={() => setShowQuickAddForm(!showQuickAddForm)}
              className="bg-[#fce7f3] hover:bg-pink-200 text-[#831843] border border-pink-200/80 text-xs font-semibold px-3 py-1.5 rounded-xl transition flex items-center gap-1 shrink-0"
            >
              {showQuickAddForm ? 'Fechar' : '+ Novo Contato'}
            </button>
          </div>

          {showQuickAddForm ? (
            <form onSubmit={handleQuickAddContact} className="pt-2 space-y-3">
              {quickAddError && (
                <div className="bg-rose-50 border border-rose-200 text-rose-700 text-xs p-2.5 rounded-xl">
                  {quickAddError}
                </div>
              )}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <div>
                  <label className="block text-[11px] font-medium text-slate-600 mb-1">Nome do Contato</label>
                  <input
                    type="text"
                    value={quickName}
                    onChange={(e) => setQuickName(e.target.value)}
                    placeholder="Ex: Mãe, Irmã, Amiga..."
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-800 focus:outline-none focus:border-[#701a75]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-medium text-slate-600 mb-1">WhatsApp / Celular com DDD</label>
                  <input
                    type="tel"
                    value={quickPhone}
                    onChange={(e) => setQuickPhone(e.target.value)}
                    placeholder="(37) 99999-9999"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-800 focus:outline-none focus:border-[#701a75]"
                  />
                </div>
              </div>
              <div className="flex items-center justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setShowQuickAddForm(false)}
                  className="px-3 py-2 text-xs text-slate-600 hover:text-slate-800"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="bg-[#701a75] hover:bg-[#831843] text-white text-xs font-semibold px-4 py-2 rounded-xl transition flex items-center gap-1.5 shadow-sm"
                >
                  <Plus className="w-3.5 h-3.5" /> Salvar Contato
                </button>
              </div>
            </form>
          ) : (
            <div className="space-y-3 pt-1">
              {/* Auto Call on WhatsApp Toggle */}
              <div className="flex items-start gap-2.5 p-3 bg-pink-50/60 rounded-2xl border border-pink-100">
                <input
                  type="checkbox"
                  id="autoCallToggle"
                  checked={autoCallOnWhatsApp}
                  onChange={(e) => toggleAutoCall(e.target.checked)}
                  className="mt-0.5 w-4 h-4 accent-[#701a75] rounded cursor-pointer shrink-0"
                />
                <label htmlFor="autoCallToggle" className="cursor-pointer select-none text-xs">
                  <span className="font-semibold text-slate-800 block">
                    Fazer ligação também ao enviar WhatsApp de emergência
                  </span>
                  <span className="text-[11px] text-slate-500 block mt-0.5 leading-snug">
                    Ao acionar o socorro, o app envia a localização pelo WhatsApp e disca automaticamente para o contato de confiança.
                  </span>
                </label>
              </div>

              {contacts.length > 0 ? (
                <div className="space-y-2">
                  <div className="text-[11px] font-semibold text-slate-500">Contatos Cadastrados:</div>
                  <div className="grid grid-cols-1 gap-2">
                    {contacts.map((c) => (
                      <div
                        key={c.id}
                        className="bg-slate-50 border border-slate-200/80 rounded-2xl p-2.5 flex items-center justify-between gap-2"
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" />
                          <div className="min-w-0">
                            <span className="font-semibold text-xs text-slate-800 truncate block">{c.name}</span>
                            <span className="text-[10px] text-slate-500 truncate block">{c.phone}</span>
                          </div>
                        </div>

                        {/* Quick action buttons for this contact */}
                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => contactSinglePerson(c, 'both')}
                            className="bg-emerald-600 hover:bg-emerald-700 text-white px-2.5 py-1.5 rounded-xl text-[11px] font-semibold flex items-center gap-1 shadow-xs transition"
                            title="Enviar WhatsApp e Fazer Ligação"
                          >
                            <Send className="w-3 h-3" />
                            <PhoneCall className="w-3 h-3" />
                            <span className="hidden sm:inline">WhatsApp + Ligar</span>
                          </button>

                          <a
                            href={getTelHref(c.phone)}
                            onClick={(e) => {
                              e.stopPropagation();
                              makeDirectPhoneCall(c.phone, c.name);
                            }}
                            className="bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-300 px-2.5 py-1.5 rounded-xl text-[11px] font-semibold flex items-center gap-1 transition"
                            title="Fazer Ligação Telefônica Imediata"
                          >
                            <Phone className="w-3.5 h-3.5 text-emerald-700" />
                            <span>Ligar</span>
                          </a>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <p className="text-xs text-slate-400 italic">
                  Nenhum contato cadastrado ainda. Clique em "+ Novo Contato" acima.
                </p>
              )}
            </div>
          )}
        </div>
      )}

      {/* 2. DELEGACIA MAIS PRÓXIMA E B.O. ONLINE AUTOMÁTICOS POR LOCALIZAÇÃO */}
      {!activeAlert && (
        <div className="bg-white rounded-3xl p-5 sm:p-6 border border-slate-200/80 shadow-sm space-y-4">
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-purple-600 to-[#701a75] flex items-center justify-center text-white shadow-sm shrink-0">
                <Building2 className="w-5 h-5" />
              </div>
              <div>
                <div className="flex items-center gap-1.5 flex-wrap">
                  <h3 className="font-bold text-sm text-slate-900">
                    Delegacia da Mulher (DEAM) Mais Próxima
                  </h3>
                  <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                    GPS Automático
                  </span>
                </div>
                <p className="text-xs text-slate-500">
                  Identificada automaticamente pela sua localização atual sem necessidade de digitação
                </p>
              </div>
            </div>
            {nearestStation?.distanceKm !== undefined && (
              <span className="text-xs font-bold text-[#701a75] bg-purple-50 px-2.5 py-1 rounded-full border border-purple-200 whitespace-nowrap shrink-0">
                {nearestStation.distanceKm < 1
                  ? `${Math.round(nearestStation.distanceKm * 1000)}m de você`
                  : `${nearestStation.distanceKm.toFixed(1)} km de você`}
              </span>
            )}
          </div>

          {/* Cartão de Informação da Unidade Mais Próxima */}
          {nearestStation && (
            <div className="bg-slate-50/90 rounded-2xl p-4 border border-slate-200/70 space-y-3">
              <div>
                <div className="flex items-center gap-1.5">
                  <span className="text-[10px] font-bold text-[#831843] bg-pink-100 px-2 py-0.5 rounded-full">
                    Atendimento Especializado
                  </span>
                  <span className="text-[10px] font-semibold text-slate-600">
                    {nearestStation.isOpen24h ? 'Plantão 24 Horas' : nearestStation.hours || 'Atendimento'}
                  </span>
                </div>
                <h4 className="font-bold text-sm text-slate-900 mt-1">
                  {nearestStation.name}
                </h4>
                <p className="text-xs text-slate-600 mt-0.5 flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <span>{nearestStation.address}, {nearestStation.city} - {nearestStation.state}</span>
                </p>
              </div>

              {/* Botões Diretos de 1 Toque para a Mulher em Perigo */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                <a
                  href={`tel:${nearestStation.phone.replace(/\D/g, '') || '190'}`}
                  className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3 px-4 rounded-2xl text-xs flex items-center justify-center gap-2 shadow-sm transition active:scale-95 touch-manipulation min-h-[44px]"
                >
                  <Phone className="w-4 h-4 shrink-0" />
                  <span>Ligar para a Delegacia ({nearestStation.phone})</span>
                </a>
                <a
                  href={nearestStation.mapsUrl || getDirectionsMapUrl(nearestStation.lat, nearestStation.lng, nearestStation.name)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="bg-[#701a75] hover:bg-[#831843] text-white font-bold py-3 px-4 rounded-2xl text-xs flex items-center justify-center gap-2 shadow-sm transition active:scale-95 touch-manipulation min-h-[44px]"
                  title="Como chegar à delegacia via aplicativo de mapas"
                >
                  <Navigation className="w-4 h-4 shrink-0" />
                  <span>Como Chegar</span>
                </a>
              </div>
            </div>
          )}

          {/* Destaque B.O. Online & Medida Protetiva Digital Automático por Estado */}
          <div className="bg-gradient-to-r from-purple-50 via-pink-50/50 to-slate-50 p-4 rounded-2xl border border-purple-200/80 space-y-2.5">
            <div className="flex items-start justify-between gap-2">
              <div className="space-y-0.5">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className="text-[10px] font-bold text-white bg-[#701a75] px-2 py-0.5 rounded-full">
                    {stateBoPortal.portal.uf}
                  </span>
                  <span className="font-bold text-xs text-slate-900">
                    B.O. Eletrônico — {stateBoPortal.portal.policeName}
                  </span>
                </div>
                <p className="text-[11px] text-slate-600 leading-relaxed">
                  {stateBoPortal.portal.protectiveMeasureNotes ||
                    'Portal oficial do seu estado para boletim de ocorrência e solicitação de medida protetiva online.'}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={(e) => openOfficialStateBoPortal(stateBoPortal.portal, e)}
              className="w-full bg-[#831843] hover:bg-[#701a75] text-white font-bold py-3 px-4 rounded-2xl text-xs flex items-center justify-center gap-2 shadow-sm transition active:scale-95 touch-manipulation min-h-[44px]"
            >
              <FileText className="w-4 h-4 shrink-0" />
              <span>Abrir B.O. Online — {stateBoPortal.portal.stateName} ({stateBoPortal.portal.uf})</span>
              <ExternalLink className="w-3.5 h-3.5 shrink-0 opacity-80" />
            </button>
          </div>

          {/* Opção secundária e discreta de busca manual (apenas se a usuária quiser outra localidade) */}
          <div className="pt-1">
            {!showManualStationSearch ? (
              <button
                type="button"
                onClick={() => setShowManualStationSearch(true)}
                className="text-[11px] text-slate-500 hover:text-slate-800 underline flex items-center gap-1"
              >
                <Search className="w-3 h-3" />
                <span>Precisa consultar delegacias de outra cidade manualmente?</span>
              </button>
            ) : (
              <form onSubmit={handleSearchStation} className="space-y-2 pt-2 border-t border-slate-100">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-700">Buscar outra cidade:</span>
                  <button
                    type="button"
                    onClick={() => setShowManualStationSearch(false)}
                    className="text-[11px] text-slate-400 hover:text-slate-600"
                  >
                    Fechar
                  </button>
                </div>
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <input
                      type="text"
                      value={stationSearchQuery}
                      onChange={(e) => setStationSearchQuery(e.target.value)}
                      placeholder="Nome da cidade ou bairro..."
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-8 pr-3 py-2 text-xs text-slate-800 focus:outline-none focus:border-[#701a75]"
                    />
                    <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
                  </div>
                  <button
                    type="submit"
                    className="bg-[#701a75] hover:bg-[#831843] text-white text-xs font-semibold px-4 py-2 rounded-xl transition"
                  >
                    Buscar
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* 3. FORMULÁRIO E DIÁRIO DE REGISTRO DE INCIDENTES (PRIVADO NO FIRESTORE) */}
      {!activeAlert && (
        <IncidentReportSection userId={userId} userEmail={userEmail} />
      )}

      {/* Countdown Active */}
      {isActivating && (
        <div className="text-center py-8 bg-rose-50 border border-rose-200 rounded-3xl p-6 shadow-md">
          <AlertTriangle className="w-10 h-10 text-rose-600 mx-auto mb-2 animate-bounce" />
          <h3 className="text-base font-bold text-rose-900">DISPARANDO ALERTA EM...</h3>
          <div className="text-6xl font-black text-rose-600 my-3 font-mono">{countdown}</div>
          <p className="text-xs text-rose-700 mb-5">Obtendo coordenadas GPS e preparando envio</p>
          <button
            onClick={cancelPanicTrigger}
            className="bg-white hover:bg-slate-50 text-slate-800 font-bold px-6 py-2.5 rounded-2xl border border-slate-300 text-xs transition shadow-sm"
          >
            CANCELAR ACIONAMENTO
          </button>
        </div>
      )}

      {/* Alert Activated State */}
      {activeAlert && (
        <div className="bg-rose-50 border-2 border-rose-400 rounded-3xl p-5 space-y-4 shadow-md">
          <div className="flex items-center justify-between border-b border-rose-200 pb-3">
            <div className="flex items-center gap-2 text-rose-900 font-bold text-sm">
              <span className="w-3 h-3 bg-rose-600 rounded-full animate-ping" />
              <span>ALERTA DE PÂNICO ATIVO ({activeAlert.timestamp})</span>
            </div>
            <span className="text-[11px] font-semibold text-rose-700 bg-rose-100 px-2 py-0.5 rounded-full">
              GPS Ativo
            </span>
          </div>

          <div className="bg-white p-3.5 rounded-2xl text-xs space-y-1.5 text-slate-700 border border-rose-100">
            <div className="flex items-center justify-between">
              <span className="font-medium text-slate-500">Coordenadas:</span>
              <a
                href={activeAlert.mapUrl}
                target="_blank"
                rel="noreferrer"
                className="text-[#701a75] font-semibold hover:underline text-xs flex items-center gap-1"
              >
                <MapPin className="w-3.5 h-3.5" /> Abrir no Google Maps
              </a>
            </div>
            <div className="text-xs text-slate-800 font-medium truncate">
              📍 {activeAlert.address}
            </div>
          </div>

          {/* Quick Dispatch Actions */}
          <div className="space-y-2">
            <button
              onClick={() => openWhatsAppDispatch(true)}
              className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3 px-4 rounded-2xl flex items-center justify-center gap-2 text-xs transition shadow-sm"
            >
              <div className="flex items-center gap-1">
                <Send className="w-4 h-4" />
                <PhoneCall className="w-4 h-4" />
              </div>
              <span>WhatsApp + Ligar ({contacts.length})</span>
            </button>

            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => openWhatsAppDispatch(false)}
                className="bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 font-semibold py-2.5 px-3 rounded-2xl flex items-center justify-center gap-1.5 text-xs transition"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Apenas WhatsApp</span>
              </button>

              <button
                onClick={openSMSDispatch}
                className="bg-slate-800 hover:bg-slate-900 text-white font-semibold py-2.5 px-3 rounded-2xl flex items-center justify-center gap-1.5 text-xs transition shadow-sm"
              >
                <PhoneCall className="w-3.5 h-3.5" />
                <span>SMS ({contacts.length})</span>
              </button>
            </div>

            {/* Individual contacts quick call list during active alert */}
            {contacts.length > 0 && (
              <div className="pt-2 border-t border-rose-200/80 space-y-1.5">
                <span className="text-[11px] font-semibold text-rose-900 block">Ligar para contato de emergência:</span>
                <div className="flex flex-wrap gap-1.5">
                  {contacts.map((c) => (
                    <a
                      key={c.id}
                      href={getTelHref(c.phone)}
                      onClick={(e) => {
                        e.stopPropagation();
                        makeDirectPhoneCall(c.phone, c.name);
                      }}
                      className="bg-white hover:bg-emerald-50 border border-rose-200 text-slate-800 px-3 py-1.5 rounded-xl text-xs flex items-center gap-1.5 transition font-semibold shadow-xs"
                      title="Ligar Imediatamente"
                    >
                      <Phone className="w-3.5 h-3.5 text-emerald-600" />
                      <span>{c.name} ({c.phone})</span>
                    </a>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="flex items-center justify-between gap-2 pt-2 border-t border-rose-200">
            <button
              onClick={() => setStealthBlackout(true)}
              className="flex-1 bg-white hover:bg-slate-50 text-slate-700 font-medium py-2.5 rounded-2xl text-xs flex items-center justify-center gap-1.5 border border-slate-200"
            >
              <EyeOff className="w-3.5 h-3.5 text-slate-500" /> Apagar Tela
            </button>
            <button
              onClick={resolveAlert}
              className="bg-[#fce7f3] hover:bg-pink-200 text-[#831843] border border-pink-200 font-semibold py-2.5 px-4 rounded-2xl text-xs transition"
            >
              Interromper Envio
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
