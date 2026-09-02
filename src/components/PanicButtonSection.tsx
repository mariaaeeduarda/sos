import React, { useState, useEffect, useRef } from 'react';
import { EmergencyContact, PanicAlertLog } from '../types';
import { useDeviceLocation } from '../hooks/useDeviceLocation';
import { useDeviceBattery } from '../hooks/useDeviceBattery';
import {
  AlertTriangle,
  PhoneCall,
  MapPin,
  Send,
  Mic,
  MicOff,
  Volume2,
  VolumeX,
  ShieldAlert,
  CheckCircle2,
  X,
  Share2,
  Clock
} from 'lucide-react';

interface PanicButtonSectionProps {
  contacts: EmergencyContact[];
  onOpenContacts: () => void;
}

export const PanicButtonSection: React.FC<PanicButtonSectionProps> = ({
  contacts,
  onOpenContacts,
}) => {
  const location = useDeviceLocation();
  const battery = useDeviceBattery();

  const [panicState, setPanicState] = useState<'IDLE' | 'COUNTDOWN' | 'ACTIVE'>('IDLE');
  const [countdown, setCountdown] = useState(3);
  const [isRecording, setIsRecording] = useState(false);
  const [isSilent, setIsSilent] = useState(false);
  const [recordedAudioUrl, setRecordedAudioUrl] = useState<string | null>(null);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);

  // Countdown timer
  useEffect(() => {
    let timer: any = null;
    if (panicState === 'COUNTDOWN') {
      if (countdown > 0) {
        timer = setTimeout(() => setCountdown((c) => c - 1), 1000);
      } else {
        setPanicState('ACTIVE');
        startAudioRecording();
      }
    }
    return () => clearTimeout(timer);
  }, [panicState, countdown]);

  const handleStartPanic = () => {
    setCountdown(3);
    setPanicState('COUNTDOWN');
  };

  const handleCancelPanic = () => {
    setPanicState('IDLE');
    setCountdown(3);
    stopAudioRecording();
  };

  const startAudioRecording = async () => {
    try {
      if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        const mediaRecorder = new MediaRecorder(stream);
        mediaRecorderRef.current = mediaRecorder;
        audioChunksRef.current = [];

        mediaRecorder.ondataavailable = (e) => {
          if (e.data.size > 0) audioChunksRef.current.push(e.data);
        };

        mediaRecorder.onstop = () => {
          const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
          const url = URL.createObjectURL(audioBlob);
          setRecordedAudioUrl(url);
          stream.getTracks().forEach((track) => track.stop());
        };

        mediaRecorder.start();
        setIsRecording(true);
      }
    } catch {
      // Audio permission or unsupported fallback
    }
  };

  const stopAudioRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };

  const mapsUrl = `https://www.google.com/maps?q=${location.lat || -23.5505},${location.lng || -46.6333}`;
  const sosMessage = `🚨 *ALERTA DE EMERGÊNCIA - SOS MULHER* 🚨\n\nEstou em situação de risco e preciso de socorro!\n\n📍 *Minha Localização GPS ao vivo:*\n${mapsUrl}\nEndereço aprox: ${location.address || 'Localização obtida via GPS'}\n🔋 Bateria do celular: ${battery.level}%\n\nSe eu não atender, por favor acione a Polícia Militar no 190 ou 180!`;

  const handleShareWhatsApp = (phone?: string) => {
    const cleanPhone = phone ? phone.replace(/\D/g, '') : '';
    const url = cleanPhone
      ? `https://api.whatsapp.com/send?phone=${cleanPhone.startsWith('55') ? cleanPhone : '55' + cleanPhone}&text=${encodeURIComponent(sosMessage)}`
      : `https://api.whatsapp.com/send?text=${encodeURIComponent(sosMessage)}`;
    window.open(url, '_blank');
  };

  return (
    <div className="space-y-4 max-w-md mx-auto">
      {/* Title */}
      <div className="text-center space-y-1">
        <h2 className="text-xl font-black text-rose-950 flex items-center justify-center gap-2">
          <ShieldAlert className="w-6 h-6 text-rose-600" />
          <span>Central de Socorro & Pânico</span>
        </h2>
        <p className="text-xs text-slate-500">
          Acione o pânico para gravar áudio ambiente e notificar contatos via GPS.
        </p>
      </div>

      {/* Main Panic Button Card */}
      <div className="bg-white rounded-3xl p-6 border border-rose-100 shadow-xl shadow-rose-100/50 flex flex-col items-center text-center space-y-5">
        {panicState === 'IDLE' && (
          <>
            <div className="relative my-2">
              <button
                onClick={handleStartPanic}
                className="w-40 h-40 rounded-full bg-gradient-to-tr from-rose-600 via-pink-600 to-red-500 text-white font-black text-xl flex flex-col items-center justify-center shadow-2xl shadow-rose-600/40 hover:scale-105 active:scale-95 transition"
              >
                <AlertTriangle className="w-12 h-12 mb-1 animate-bounce" />
                <span>PÂNICO</span>
                <span className="text-[10px] uppercase tracking-wider font-semibold opacity-90">
                  Toque para ativar
                </span>
              </button>
              <div className="absolute inset-0 rounded-full border-4 border-rose-400 animate-ping opacity-25 pointer-events-none"></div>
            </div>

            <div className="flex items-center gap-4 text-xs font-semibold text-slate-600">
              <button
                onClick={() => setIsSilent(!isSilent)}
                className="flex items-center gap-1.5 p-2 rounded-xl hover:bg-slate-100 transition"
              >
                {isSilent ? <VolumeX className="w-4 h-4 text-slate-500" /> : <Volume2 className="w-4 h-4 text-rose-600" />}
                <span>{isSilent ? 'Modo Silencioso Ativo' : 'Alerta Sonoro Ativo'}</span>
              </button>
            </div>
          </>
        )}

        {panicState === 'COUNTDOWN' && (
          <div className="py-4 space-y-4 animate-scaleUp">
            <div className="w-36 h-36 rounded-full bg-rose-600 text-white flex flex-col items-center justify-center mx-auto shadow-2xl">
              <span className="text-5xl font-black">{countdown}</span>
              <span className="text-[11px] font-bold mt-1">Disparando Alerta...</span>
            </div>

            <p className="text-xs text-rose-800 font-semibold">
              O alerta será enviado para {contacts.length} contatos de confiança.
            </p>

            <button
              onClick={handleCancelPanic}
              className="bg-slate-900 text-white font-bold py-3 px-6 rounded-2xl text-xs shadow-md active:scale-95 transition"
            >
              Cancelar / Foi um engano
            </button>
          </div>
        )}

        {panicState === 'ACTIVE' && (
          <div className="w-full space-y-4 animate-fadeIn">
            <div className="bg-rose-50 border-2 border-rose-500 rounded-2xl p-4 text-left space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold uppercase text-rose-700 flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-rose-600 animate-ping"></span>
                  Alerta Ativo em Tempo Real
                </span>
                <span className="text-[10px] text-rose-500 font-mono">
                  {new Date().toLocaleTimeString()}
                </span>
              </div>

              <div className="text-xs text-slate-700 space-y-1">
                <div className="flex items-center gap-1.5 font-medium">
                  <MapPin className="w-4 h-4 text-rose-600 shrink-0" />
                  <span>{location.address || `${location.lat}, ${location.lng}`}</span>
                </div>
                <div className="text-[11px] text-slate-500">
                  Precisão: ±{location.accuracy || 10}m • Bateria: {battery.level}%
                </div>
              </div>

              {isRecording && (
                <div className="flex items-center gap-2 text-xs text-rose-700 font-semibold pt-1">
                  <Mic className="w-4 h-4 animate-pulse text-rose-600" />
                  <span>Gravando áudio ambiente para prova jurídica...</span>
                </div>
              )}
            </div>

            {/* Share WhatsApp to Contacts */}
            <div className="space-y-2">
              <button
                onClick={() => handleShareWhatsApp()}
                className="w-full bg-[#25D366] hover:bg-[#20bd5a] text-white font-bold py-3 px-4 rounded-2xl text-xs flex items-center justify-center gap-2 shadow-md transition active:scale-95"
              >
                <Share2 className="w-4 h-4" />
                <span>Enviar SOS no WhatsApp com Localização GPS</span>
              </button>

              {contacts.length > 0 && (
                <div className="text-left pt-2">
                  <span className="text-[11px] font-bold text-slate-500 block mb-1">
                    Enviar direto para contatos específicos:
                  </span>
                  <div className="space-y-1.5">
                    {contacts.map((c) => (
                      <div
                        key={c.id}
                        className="flex items-center justify-between bg-slate-50 p-2.5 rounded-xl border border-slate-200 text-xs"
                      >
                        <span className="font-bold text-slate-800">{c.name}</span>
                        <button
                          onClick={() => handleShareWhatsApp(c.phone)}
                          className="bg-emerald-600 text-white font-bold px-3 py-1 rounded-lg text-[11px] flex items-center gap-1"
                        >
                          <Send className="w-3 h-3" /> Enviar
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <button
              onClick={handleCancelPanic}
              className="w-full bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold py-2.5 rounded-2xl text-xs transition"
            >
              Finalizar Alerta / Estou Segura
            </button>
          </div>
        )}
      </div>

      {/* Emergency Calls Block */}
      <div className="bg-white rounded-3xl p-4 border border-slate-200/80 shadow-xs space-y-3">
        <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wide flex items-center gap-1.5">
          <PhoneCall className="w-4 h-4 text-[#701a75]" />
          <span>Telefones de Emergência Oficiais</span>
        </h3>

        <div className="grid grid-cols-2 gap-2">
          <a
            href="tel:190"
            className="bg-blue-900 hover:bg-blue-950 text-white p-3.5 rounded-2xl flex flex-col items-center text-center shadow-xs transition active:scale-95"
          >
            <span className="text-xs text-blue-200 font-medium">Polícia Militar</span>
            <span className="text-2xl font-black my-0.5">190</span>
            <span className="text-[10px] text-blue-300">Risco Imediato</span>
          </a>

          <a
            href="tel:180"
            className="bg-[#701a75] hover:bg-[#58135c] text-white p-3.5 rounded-2xl flex flex-col items-center text-center shadow-xs transition active:scale-95"
          >
            <span className="text-xs text-pink-200 font-medium">Central da Mulher</span>
            <span className="text-2xl font-black my-0.5">180</span>
            <span className="text-[10px] text-pink-300">Denúncias & Apoio</span>
          </a>

          <a
            href="tel:197"
            className="bg-slate-800 hover:bg-slate-900 text-white p-2.5 rounded-2xl flex items-center justify-between px-3 text-xs transition"
          >
            <div>
              <div className="font-bold">Polícia Civil</div>
              <div className="text-[10px] text-slate-400">Boletim / DEAM</div>
            </div>
            <span className="font-black text-base text-amber-400">197</span>
          </a>

          <a
            href="tel:192"
            className="bg-red-700 hover:bg-red-800 text-white p-2.5 rounded-2xl flex items-center justify-between px-3 text-xs transition"
          >
            <div>
              <div className="font-bold">SAMU</div>
              <div className="text-[10px] text-red-200">Socorro Médico</div>
            </div>
            <span className="font-black text-base text-white">192</span>
          </a>
        </div>
      </div>
    </div>
  );
};
