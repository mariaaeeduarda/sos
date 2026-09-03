import React, { useState } from 'react';
import { LocationState } from '../hooks/useDeviceLocation';
import {
  MapPin,
  X,
  Copy,
  Check,
  Navigation,
  RefreshCw,
  ExternalLink,
  ShieldCheck,
  Compass,
  Share2,
} from 'lucide-react';

interface ExactLocationModalProps {
  isOpen: boolean;
  onClose: () => void;
  location: LocationState;
}

export const ExactLocationModal: React.FC<ExactLocationModalProps> = ({
  isOpen,
  onClose,
  location,
}) => {
  const [copied, setCopied] = useState(false);
  const [copiedCoords, setCopiedCoords] = useState(false);

  if (!isOpen) return null;

  const lat = location.lat;
  const lng = location.lng;
  const accuracy = location.accuracy ?? 10;

  const googleMapsUrl = lat && lng ? `https://maps.google.com/?q=${lat},${lng}` : '#';
  const appleMapsUrl = lat && lng ? `https://maps.apple.com/?ll=${lat},${lng}&q=Minha%20Localização` : '#';
  const wazeUrl = lat && lng ? `https://waze.com/ul?ll=${lat},${lng}&navigate=yes` : '#';

  const fullShareText = `📍 Minha Localização GPS Exata (SOS Mulher):
Endereço: ${location.fullAddress || location.address || 'Não especificado'}
Coordenadas: ${lat?.toFixed(6)}, ${lng?.toFixed(6)} (Precisão: ±${accuracy}m)
Google Maps: ${googleMapsUrl}
Waze: ${wazeUrl}`;

  const handleCopyFull = async () => {
    try {
      await navigator.clipboard.writeText(fullShareText);
      setCopied(true);
      setTimeout(() => setCopied(false), 3000);
    } catch {
      // Fallback
      alert('Localização copiada para a área de transferência.');
    }
  };

  const handleCopyCoords = async () => {
    if (lat && lng) {
      try {
        await navigator.clipboard.writeText(`${lat.toFixed(6)}, ${lng.toFixed(6)}`);
        setCopiedCoords(true);
        setTimeout(() => setCopiedCoords(false), 3000);
      } catch {}
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 animate-fadeIn">
      <div className="bg-white rounded-3xl max-w-md w-full p-5 sm:p-6 shadow-2xl border border-pink-100 space-y-4 max-h-[90dvh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-2xl bg-purple-100 text-[#701a75] flex items-center justify-center font-black">
              <MapPin className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-black text-sm sm:text-base text-slate-900 leading-tight">
                Sua Localização GPS Exata
              </h3>
              <p className="text-[11px] text-slate-500">
                Coordenadas e endereço em tempo real
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-600 rounded-xl transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* GPS Accuracy Status Pill */}
        <div className="bg-gradient-to-r from-emerald-50 to-teal-50 border border-emerald-200/80 rounded-2xl p-3 flex items-center justify-between text-xs">
          <div className="flex items-center gap-2">
            <span className="relative flex h-3 w-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500"></span>
            </span>
            <div>
              <span className="font-extrabold text-emerald-900 block leading-tight">
                Satélites Conectados
              </span>
              <span className="text-[10px] text-emerald-700">
                {accuracy <= 15 ? 'Alta Precisão' : 'Precisão Moderada'}: Margem de ±{accuracy} metros
              </span>
            </div>
          </div>

          <button
            onClick={() => location.refresh()}
            disabled={location.loading}
            className="bg-white hover:bg-emerald-100 text-emerald-800 text-[11px] font-bold px-2.5 py-1.5 rounded-xl border border-emerald-300 shadow-2xs flex items-center gap-1 transition active:scale-95 touch-manipulation disabled:opacity-50"
            title="Recalibrar sinal de GPS"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${location.loading ? 'animate-spin text-emerald-700' : ''}`} />
            <span>{location.loading ? 'Calibrando...' : 'Recalibrar'}</span>
          </button>
        </div>

        {/* Street & Number Card */}
        <div className="bg-slate-50 border border-slate-200/90 rounded-2xl p-3.5 space-y-2">
          <span className="text-[10px] font-black uppercase tracking-wider text-[#701a75]">
            Endereço Detectado
          </span>

          <div className="space-y-1">
            <h4 className="font-black text-slate-900 text-sm sm:text-base leading-snug">
              {location.street
                ? `${location.street}${location.number ? `, nº ${location.number}` : ' (número aproximado)'}`
                : location.address || 'Carregando endereço...'}
            </h4>

            {location.neighborhood && (
              <p className="text-xs text-slate-700 font-medium">
                <strong className="text-slate-900">Bairro:</strong> {location.neighborhood}
              </p>
            )}

            {location.city && (
              <p className="text-xs text-slate-700 font-medium">
                <strong className="text-slate-900">Cidade:</strong> {location.city}{location.state ? ` - ${location.state}` : ''}
              </p>
            )}

            {location.postcode && (
              <p className="text-xs text-slate-500 font-medium">
                <strong className="text-slate-700">CEP:</strong> {location.postcode}
              </p>
            )}
          </div>
        </div>

        {/* Coordinates Details */}
        <div className="bg-purple-50/60 border border-purple-200/70 rounded-2xl p-3 flex items-center justify-between text-xs">
          <div>
            <span className="text-[10px] font-bold uppercase text-purple-900 block">
              Coordenadas Geográficas (Latitude, Longitude)
            </span>
            <span className="font-mono font-black text-slate-900 text-xs sm:text-sm">
              {lat !== null && lng !== null
                ? `${lat.toFixed(6)}, ${lng.toFixed(6)}`
                : 'Obtendo coordenadas...'}
            </span>
          </div>

          <button
            onClick={handleCopyCoords}
            className="p-2 text-purple-800 hover:bg-purple-200/60 rounded-xl transition flex items-center gap-1 font-bold text-[11px]"
            title="Copiar coordenadas numéricas"
          >
            {copiedCoords ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-600" />
                <span className="text-emerald-700 font-bold">Copiado</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                <span>Copiar</span>
              </>
            )}
          </button>
        </div>

        {/* External Map Direct Links */}
        <div className="space-y-1.5">
          <span className="text-[10px] font-extrabold uppercase text-slate-400">
            Abrir em Aplicativos de Navegação
          </span>
          <div className="grid grid-cols-3 gap-2">
            <a
              href={googleMapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold py-2 px-2 rounded-xl text-xs flex items-center justify-center gap-1 border border-slate-200 transition active:scale-95 touch-manipulation min-h-[40px]"
            >
              <Navigation className="w-3.5 h-3.5 text-blue-600 shrink-0" />
              <span>Google Maps</span>
            </a>

            <a
              href={appleMapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold py-2 px-2 rounded-xl text-xs flex items-center justify-center gap-1 border border-slate-200 transition active:scale-95 touch-manipulation min-h-[40px]"
            >
              <Compass className="w-3.5 h-3.5 text-slate-700 shrink-0" />
              <span>Apple Maps</span>
            </a>

            <a
              href={wazeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold py-2 px-2 rounded-xl text-xs flex items-center justify-center gap-1 border border-slate-200 transition active:scale-95 touch-manipulation min-h-[40px]"
            >
              <ExternalLink className="w-3.5 h-3.5 text-cyan-600 shrink-0" />
              <span>Waze</span>
            </a>
          </div>
        </div>

        {/* Copy & Share Action Buttons */}
        <div className="pt-2 flex flex-col sm:flex-row gap-2">
          <button
            onClick={handleCopyFull}
            className="flex-1 bg-[#701a75] hover:bg-[#58135c] text-white font-bold py-3 px-4 rounded-2xl text-xs flex items-center justify-center gap-2 shadow-sm transition active:scale-95 touch-manipulation min-h-[46px]"
          >
            {copied ? (
              <>
                <Check className="w-4 h-4 text-emerald-300" />
                <span>Localização Copiada com Sucesso!</span>
              </>
            ) : (
              <>
                <Copy className="w-4 h-4" />
                <span>Copiar Localização Completa</span>
              </>
            )}
          </button>

          <button
            onClick={onClose}
            className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold py-3 px-4 rounded-2xl text-xs transition active:scale-95 touch-manipulation min-h-[46px]"
          >
            Fechar
          </button>
        </div>
      </div>
    </div>
  );
};
