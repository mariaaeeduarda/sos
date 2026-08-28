import React, { useState } from 'react';
import {
  Shield,
  Lock,
  EyeOff,
  Bell,
  UserPlus,
  Search,
  MapPin,
  Phone,
  MessageSquare,
  Share2,
  Copy,
  Check,
  X,
  BatteryCharging,
  Battery,
  BatteryMedium,
  BatteryWarning,
  Zap,
  Trash2,
  Star,
  CheckCircle2,
  Navigation,
  Sparkles,
  ExternalLink
} from 'lucide-react';
import { EmergencyContact, AppCustomization } from '../types';
import { useDeviceBattery } from '../hooks/useDeviceBattery';
import { useDeviceLocation } from '../hooks/useDeviceLocation';

interface CirclesViewProps {
  contacts: EmergencyContact[];
  onSaveContacts: (newContacts: EmergencyContact[]) => void;
  onActivateDisguise: () => void;
  onNavigateToMap?: (contact?: EmergencyContact) => void;
  customization?: AppCustomization;
}

export const CirclesView: React.FC<CirclesViewProps> = ({
  contacts,
  onSaveContacts,
  onActivateDisguise,
  onNavigateToMap,
  customization,
}) => {
  const { location: gpsLocation } = useDeviceLocation();
  const [searchQuery, setSearchQuery] = useState('');
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [showNotificationsModal, setShowNotificationsModal] = useState(false);
  const [selectedContactMap, setSelectedContactMap] = useState<EmergencyContact | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [copiedCode, setCopiedCode] = useState(false);

  // New Contact Form State
  const [newName, setNewName] = useState('');
  const [newPhone, setNewPhone] = useState('');
  const [newRelationship, setNewRelationship] = useState('Amiga Próxima');
  const [newLocation, setNewLocation] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const appTitle = customization?.name || 'SOS Mulher';
  const inviteCode = `SOS-PROT-${Math.floor(1000 + Math.random() * 9000)}`;
  const deviceBattery = useDeviceBattery();

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  const handleCopyInviteCode = () => {
    try {
      navigator.clipboard.writeText(inviteCode);
      setCopiedCode(true);
      showToast('Código de convite copiado para a área de transferência!');
      setTimeout(() => setCopiedCode(false), 3000);
    } catch {
      showToast(`Código: ${inviteCode}`);
    }
  };

  const handleShareInviteLink = () => {
    const text = `🔒 *CONVITE REDE DE CONFIANÇA - ${appTitle.toUpperCase()}*\nEstou te convidando para fazer parte do meu círculo de proteção e apoio mútuo no aplicativo ${appTitle}.\n\n🔑 Meu código de acesso: *${inviteCode}*\n(Válido por 24h)\n\nBaixe ou acesse o aplicativo para conectarmos nossos trajetos e alertas de emergência.`;
    const shareUrl = `https://api.whatsapp.com/send?text=${encodeURIComponent(text)}`;
    window.open(shareUrl, '_blank');
    showToast('Link de convite gerado para envio via WhatsApp!');
  };

  const getCleanPhoneDigits = (rawPhone: string) => {
    return rawPhone.replace(/\D/g, '');
  };

  const makeDirectPhoneCall = (rawPhone: string, contactName?: string) => {
    const clean = getCleanPhoneDigits(rawPhone);
    if (!clean) {
      showToast('Número de telefone inválido.');
      return;
    }
    const telHref = clean.startsWith('55') && clean.length >= 12 ? `tel:+${clean}` : `tel:+55${clean}`;
    try {
      window.location.href = telHref;
    } catch {}
    showToast(`Discando para ${contactName || rawPhone}...`);
  };

  const openWhatsAppChat = (c: EmergencyContact) => {
    const digits = getCleanPhoneDigits(c.phone);
    if (!digits) {
      showToast('Número de telefone inválido para WhatsApp.');
      return;
    }
    const phone55 = digits.startsWith('55') && digits.length >= 12 ? digits : `55${digits}`;
    const msg = encodeURIComponent(
      `Oi ${c.name}! Estou compartilhando meu status de segurança pelo ${appTitle}.\n📍 Minha localização atual está ativa na Rede de Confiança.`
    );
    window.open(`https://api.whatsapp.com/send?phone=${phone55}&text=${msg}`, '_blank');
    showToast(`Abrindo conversa no WhatsApp com ${c.name}...`);
  };

  const handleAddContact = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) {
      setErrorMsg('Informe o nome do contato.');
      return;
    }
    const cleanPhone = newPhone.replace(/\D/g, '');
    if (cleanPhone.length < 8) {
      setErrorMsg('Informe um número de telefone com DDD válido.');
      return;
    }

    const newContact: EmergencyContact = {
      id: `contact-${Date.now()}`,
      name: newName.trim(),
      phone: newPhone.trim(),
      relationship: newRelationship.trim(),
      location: 'Localização em Tempo Real Autorizada',
      batteryLevel: Math.floor(Math.random() * 40) + 60,
      lastSeen: 'Agora',
      statusColor: 'emerald',
      avatarUrl: `https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80`,
      isPrimary: contacts.length === 0,
    };

    const updated = [...contacts, newContact];
    onSaveContacts(updated);
    setNewName('');
    setNewPhone('');
    setNewRelationship('Amiga Próxima');
    setErrorMsg('');
    setShowInviteModal(false);
    showToast(`${newContact.name} foi adicionada à sua Rede de Confiança!`);
  };

  const handleDeleteContact = (id: string, name: string) => {
    const updated = contacts.filter((c) => c.id !== id);
    onSaveContacts(updated);
    showToast(`${name} foi removida da Rede de Confiança.`);
  };

  const filteredContacts = contacts.filter(
    (c) =>
      c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.relationship.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (c.location && c.location.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  return (
    <div className="space-y-4 text-slate-800 animate-fadeIn">
      {/* Toast Notification Alert */}
      {toastMessage && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 z-50 bg-white text-slate-800 text-xs font-semibold px-4 py-2.5 rounded-2xl shadow-xl backdrop-blur-md flex items-center gap-2 border border-pink-200 animate-fadeIn">
          <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* 1. TOP HEADER */}
      <div className="-mx-4 sm:-mx-6 -mt-4 bg-white/95 backdrop-blur-md px-4 sm:px-6 pt-3.5 pb-2.5 flex items-center justify-between border-b border-slate-200/80 shadow-xs">
        {/* Left: Avatar / Shield Icon, App Name, 'Protegida' Badge, 'Compartilhando localização ao vivo' */}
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

        {/* Right: Stealth EyeOff + Battery Indicator + Notification Bell with Badge 3 */}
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

          <button
            onClick={() => setShowNotificationsModal(true)}
            className="relative w-8 h-8 rounded-full bg-slate-100 hover:bg-pink-50 border border-slate-200 text-slate-600 hover:text-[#701a75] flex items-center justify-center transition shadow-xs"
            title="Notificações"
          >
            <Bell className="w-4 h-4" />
            <span className="absolute -top-1 -right-1 w-4 h-4 bg-[#db2777] text-white font-bold text-[9px] rounded-full flex items-center justify-center border-2 border-white shadow-xs">
              3
            </span>
          </button>
        </div>
      </div>

      {/* 2. TITLE BAR: Rede de Confiança & + Convidar Button */}
      <div className="flex items-center justify-between pt-1">
        <div>
          <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
            Rede de Confiança
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 font-medium">
            Sua rede de proteção e apoio mútuo
          </p>
        </div>

        <button
          onClick={() => setShowInviteModal(true)}
          className="bg-gradient-to-r from-[#701a75] to-[#db2777] hover:opacity-95 text-white font-bold px-4 py-2.5 rounded-2xl flex items-center gap-2 shadow-md shadow-pink-900/15 active:scale-95 transition text-xs sm:text-sm shrink-0"
        >
          <UserPlus className="w-4 h-4" />
          <span>+ Convidar</span>
        </button>
      </div>

      {/* 3. CONTATOS DE CONFIANÇA SEARCH & SUMMARY BOX */}
      <div className="bg-white rounded-3xl p-4 sm:p-5 border border-slate-200/80 shadow-sm space-y-3.5">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-bold text-sm text-slate-900">Contatos de Confiança</h3>
            <p className="text-xs text-slate-500 font-medium">
              Pessoas que recebem seus alertas e localização
            </p>
          </div>
          <span className="bg-[#fce7f3] border border-pink-200 text-[#831843] text-xs font-bold px-3 py-1 rounded-full shrink-0">
            {contacts.length} pessoas
          </span>
        </div>

        {/* Search Input Box */}
        <div className="relative bg-slate-50 border border-slate-200 rounded-2xl flex items-center px-3.5 py-2.5 focus-within:bg-white focus-within:border-pink-400 focus-within:ring-2 focus-within:ring-pink-100 transition">
          <Search className="w-4 h-4 text-slate-400 shrink-0 mr-2.5" />
          <input
            type="text"
            placeholder="Buscar contato por nome ou parentesco..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-transparent text-xs sm:text-sm text-slate-800 placeholder-slate-400 focus:outline-hidden font-medium"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="p-1 text-slate-400 hover:text-slate-600 mr-1"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* 4. LIST OF DETAILED CONTACT CARDS (MATCHING SCREENSHOTS) */}
      <div className="space-y-3">
        {filteredContacts.length === 0 ? (
          <div className="bg-white rounded-3xl p-8 border border-dashed border-slate-300 text-center space-y-3 shadow-xs">
            <div className="w-12 h-12 rounded-full bg-pink-50 text-pink-500 mx-auto flex items-center justify-center">
              <UserPlus className="w-6 h-6" />
            </div>
            <div>
              <p className="text-sm font-bold text-slate-800">Sua Rede de Confiança está vazia</p>
              <p className="text-xs text-slate-500 mt-1 max-w-[250px] mx-auto">
                Adicione amigos, familiares e pessoas de confiança para receberem seus alertas de emergência.
              </p>
            </div>
            <button
              onClick={() => setShowInviteModal(true)}
              className="mt-3 bg-gradient-to-r from-[#701a75] to-[#db2777] text-white font-bold text-xs px-5 py-2.5 rounded-2xl shadow-md transition active:scale-95"
            >
              + Adicionar Contato de Confiança
            </button>
          </div>
        ) : (
          filteredContacts.map((contact) => {
            const statusBgColor =
              contact.statusColor === 'blue'
                ? 'bg-sky-500'
                : contact.statusColor === 'amber'
                ? 'bg-amber-500'
                : 'bg-emerald-500';

            return (
              <div
                key={contact.id}
                className="bg-white rounded-3xl p-4 sm:p-5 border border-slate-200/80 shadow-sm hover:shadow-md transition space-y-3.5 group"
              >
                {/* Card Header: Avatar with Status Dot, Name, Relationship Badge, Location & Battery */}
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    {/* User Avatar with Status Indicator Ring */}
                    <div className="relative shrink-0">
                      <div className="w-12 h-12 rounded-full overflow-hidden border-2 border-pink-300 shadow-xs bg-slate-100">
                        <img
                          src={
                            contact.avatarUrl ||
                            'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80'
                          }
                          alt={contact.name}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <span
                        className={`absolute bottom-0 right-0 w-3.5 h-3.5 rounded-full border-2 border-white shadow-xs ${statusBgColor}`}
                        title="Status Online"
                      />
                    </div>

                    {/* Name, Relationship Pill & Location */}
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h4 className="font-extrabold text-sm sm:text-base text-slate-900 truncate">
                          {contact.name}
                        </h4>
                        <span className="bg-[#fce7f3] border border-pink-200/90 text-[#831843] text-[11px] font-bold px-2.5 py-0.5 rounded-full truncate">
                          {contact.relationship}
                        </span>
                        {contact.isPrimary && (
                          <span className="bg-amber-50 border border-amber-200 text-amber-800 text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-0.5">
                            <Star className="w-2.5 h-2.5 fill-amber-500 text-amber-500" /> Principal
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-1 text-slate-500 text-xs mt-1 font-medium truncate">
                        <MapPin className="w-3.5 h-3.5 text-[#db2777] shrink-0" />
                        <span className="truncate">{contact.location || gpsLocation?.shortAddress || 'Região Atual'}</span>
                      </div>
                    </div>
                  </div>

                  {/* Battery & Last Seen */}
                  <div className="text-right shrink-0">
                    <div className="flex items-center justify-end gap-1 text-xs font-bold text-slate-700">
                      <BatteryCharging className="w-3.5 h-3.5 text-emerald-600" />
                      <span>{contact.batteryLevel ?? 88}%</span>
                    </div>
                    <span className="text-[11px] text-slate-400 font-medium block mt-0.5">
                      {contact.lastSeen || 'Agora'}
                    </span>
                  </div>
                </div>

                {/* Action Buttons: [Ver no Mapa] [Ligar] [WhatsApp] [Excluir] */}
                <div className="grid grid-cols-[1fr_1fr_1fr_auto] gap-2 pt-1 border-t border-slate-100">
                  {/* 1. Ver no Mapa */}
                  <button
                    onClick={() => {
                      if (onNavigateToMap) {
                        onNavigateToMap(contact);
                      } else {
                        setSelectedContactMap(contact);
                      }
                    }}
                    className="bg-slate-50 hover:bg-pink-50 border border-slate-200/90 hover:border-pink-200 text-slate-700 hover:text-[#701a75] py-2 px-1 sm:px-2 rounded-2xl text-[10px] sm:text-xs font-bold flex items-center justify-center gap-1 sm:gap-1.5 transition shadow-2xs"
                  >
                    <MapPin className="w-3.5 h-3.5 text-[#db2777]" />
                    <span className="truncate">Mapa</span>
                  </button>

                  {/* 2. Ligar */}
                  <button
                    onClick={() => makeDirectPhoneCall(contact.phone, contact.name)}
                    className="bg-slate-50 hover:bg-emerald-50 border border-slate-200/90 hover:border-emerald-200 text-slate-700 hover:text-emerald-700 py-2 px-1 sm:px-2 rounded-2xl text-[10px] sm:text-xs font-bold flex items-center justify-center gap-1 sm:gap-1.5 transition shadow-2xs"
                  >
                    <Phone className="w-3.5 h-3.5 text-emerald-600" />
                    <span className="truncate">Ligar</span>
                  </button>

                  {/* 3. WhatsApp */}
                  <button
                    onClick={() => openWhatsAppChat(contact)}
                    className="bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-800 py-2 px-1 sm:px-2 rounded-2xl text-[10px] sm:text-xs font-bold flex items-center justify-center gap-1 sm:gap-1.5 transition shadow-2xs"
                  >
                    <MessageSquare className="w-3.5 h-3.5 text-emerald-600 fill-emerald-100" />
                    <span className="truncate">WhatsApp</span>
                  </button>

                  {/* 4. Remover */}
                  <button
                    onClick={() => handleDeleteContact(contact.id, contact.name)}
                    className="bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-600 py-2 px-3 rounded-2xl text-xs font-bold flex items-center justify-center transition shadow-2xs"
                    title="Remover Contato"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* 5. CÓDIGO DE CONVITE RÁPIDO CARD (PIXEL-ACCURATE TO SCREENSHOT) */}
      <div className="bg-white rounded-3xl p-5 border border-slate-200/80 shadow-sm space-y-3.5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Share2 className="w-5 h-5 text-[#701a75]" />
            <h3 className="font-extrabold text-sm sm:text-base text-slate-900">
              Código de Convite Rápido
            </h3>
          </div>
          <span className="bg-[#fce7f3] border border-pink-200 text-[#831843] text-[11px] font-bold px-2.5 py-0.5 rounded-full">
            Expira em 24h
          </span>
        </div>

        <p className="text-xs text-slate-600 leading-relaxed font-medium">
          Envie para amigas e parentes para entrarem na sua rede de proteção no aplicativo {appTitle}.
        </p>

        {/* Big Code Pill with 'Copiar' and 'Compartilhar' */}
        <div className="bg-slate-50 border border-slate-200/90 rounded-2xl p-2.5 sm:p-3 flex items-center justify-between gap-2">
          <span className="font-mono font-black text-sm sm:text-base text-slate-900 tracking-wider pl-2 select-all">
            {inviteCode}
          </span>

          <div className="flex items-center gap-1.5">
            <button
              onClick={handleCopyInviteCode}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition shadow-xs ${
                copiedCode
                  ? 'bg-emerald-600 text-white'
                  : 'bg-gradient-to-r from-[#701a75] to-[#db2777] hover:opacity-95 text-white'
              }`}
            >
              {copiedCode ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedCode ? 'Copiado!' : 'Copiar'}</span>
            </button>

            <button
              onClick={handleShareInviteLink}
              className="p-2 bg-pink-100 hover:bg-pink-200 border border-pink-200 text-[#701a75] rounded-xl transition"
              title="Compartilhar Convite via WhatsApp"
            >
              <ExternalLink className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* 6. MODAL: ADICIONAR / CONVIDAR NOVO MEMBRO */}
      {showInviteModal && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4 animate-fadeIn">
          <div className="bg-white border border-slate-200 rounded-3xl p-5 sm:p-6 max-w-md w-full shadow-2xl text-slate-900 space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-2xl bg-pink-100 text-[#701a75] border border-pink-200 flex items-center justify-center">
                  <UserPlus className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-extrabold text-base text-slate-900">Convidar para o Círculo</h3>
                  <p className="text-xs text-slate-500">Adicione uma pessoa de confiança</p>
                </div>
              </div>
              <button
                onClick={() => setShowInviteModal(false)}
                className="text-slate-400 hover:text-slate-600 p-1"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {errorMsg && (
              <div className="p-3 bg-rose-50 border border-rose-200 text-rose-800 rounded-2xl text-xs font-semibold">
                {errorMsg}
              </div>
            )}

            <form onSubmit={handleAddContact} className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Nome Completo</label>
                <input
                  type="text"
                  placeholder="Ex: Clara Silva"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-2xl text-xs sm:text-sm text-slate-800 placeholder-slate-400 focus:outline-hidden focus:border-pink-400 focus:ring-2 focus:ring-pink-100"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Telefone (com DDD)</label>
                  <input
                    type="tel"
                    placeholder="(11) 99999-8888"
                    value={newPhone}
                    onChange={(e) => setNewPhone(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-2xl text-xs sm:text-sm text-slate-800 placeholder-slate-400 focus:outline-hidden focus:border-pink-400 focus:ring-2 focus:ring-pink-100"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Vínculo / Parentesco</label>
                  <select
                    value={newRelationship}
                    onChange={(e) => setNewRelationship(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-2xl text-xs sm:text-sm text-slate-800 focus:outline-hidden focus:border-pink-400 cursor-pointer"
                  >
                    <option value="Mãe">Mãe</option>
                    <option value="Irmã / Irmão">Irmã / Irmão</option>
                    <option value="Amiga (Faculdade)">Amiga (Faculdade)</option>
                    <option value="Amiga de Confiança">Amiga de Confiança</option>
                    <option value="Prima & Colega de Apto">Prima & Colega de Apto</option>
                    <option value="Vizinha de Apoio">Vizinha de Apoio</option>
                    <option value="Advogada / Defensoria">Advogada / Defensoria</option>
                  </select>
                </div>
              </div>

              <div className="pt-2 flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setShowInviteModal(false)}
                  className="w-1/2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold py-2.5 rounded-2xl text-xs transition"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="w-1/2 bg-gradient-to-r from-[#701a75] to-[#db2777] hover:opacity-95 text-white font-bold py-2.5 rounded-2xl text-xs shadow-md transition"
                >
                  Salvar no Círculo
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 7. MODAL: VER CONTATO NO MAPA */}
      {selectedContactMap && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4 animate-fadeIn">
          <div className="bg-white border border-slate-200 rounded-3xl p-5 max-w-sm w-full shadow-2xl text-slate-900 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-full overflow-hidden border-2 border-pink-400">
                  <img
                    src={selectedContactMap.avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80'}
                    alt={selectedContactMap.name}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div>
                  <h3 className="font-extrabold text-sm text-slate-900 leading-tight">
                    {selectedContactMap.name}
                  </h3>
                  <span className="text-[11px] text-[#db2777] font-semibold">
                    {selectedContactMap.relationship}
                  </span>
                </div>
              </div>
              <button
                onClick={() => setSelectedContactMap(null)}
                className="text-slate-400 hover:text-slate-600 p-1"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-200 space-y-2 text-xs">
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-[#db2777]" />
                <span className="font-bold text-slate-800">{selectedContactMap.location || gpsLocation?.shortAddress || 'Região Atual'}</span>
              </div>
              <div className="flex items-center justify-between text-slate-600">
                <span>Nível de Bateria:</span>
                <span className="font-bold text-emerald-700 font-mono">
                  {selectedContactMap.batteryLevel ?? 88}%
                </span>
              </div>
              <div className="flex items-center justify-between text-slate-600">
                <span>Última atualização:</span>
                <span className="font-medium text-slate-700">{selectedContactMap.lastSeen || 'Agora'}</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => {
                  makeDirectPhoneCall(selectedContactMap.phone, selectedContactMap.name);
                  setSelectedContactMap(null);
                }}
                className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2.5 px-3 rounded-2xl text-xs flex items-center justify-center gap-1.5 transition"
              >
                <Phone className="w-3.5 h-3.5" />
                <span>Ligar</span>
              </button>

              <button
                onClick={() => {
                  openWhatsAppChat(selectedContactMap);
                  setSelectedContactMap(null);
                }}
                className="bg-emerald-50 hover:bg-emerald-100 border border-emerald-300 text-emerald-800 font-bold py-2.5 px-3 rounded-2xl text-xs flex items-center justify-center gap-1.5 transition"
              >
                <MessageSquare className="w-3.5 h-3.5" />
                <span>WhatsApp</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 8. NOTIFICATIONS DRAWER */}
      {showNotificationsModal && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4 animate-fadeIn">
          <div className="bg-white border border-slate-200 rounded-3xl p-5 max-w-md w-full shadow-2xl text-slate-900 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Bell className="w-5 h-5 text-[#701a75]" />
                <h3 className="font-bold text-base text-slate-900">Avisos da Rede de Confiança</h3>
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
                    <CheckCircle2 className="w-3.5 h-3.5" /> Clara Silva conectada
                  </span>
                  <span className="text-[10px] text-slate-400">Agora</span>
                </div>
                <p className="text-slate-600">
                  Sua mãe está com acompanhamento em tempo real sincronizado nos Jardins.
                </p>
              </div>

              <div className="bg-slate-50 border border-slate-200 p-3 rounded-2xl space-y-1">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-[#701a75] flex items-center gap-1">
                    <Shield className="w-3.5 h-3.5" /> Monitoramento Ativo
                  </span>
                  <span className="text-[10px] text-slate-400">Há 10 min</span>
                </div>
                <p className="text-slate-600">
                  4 contatos estão recebendo seus check-ins de percurso.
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
    </div>
  );
};
