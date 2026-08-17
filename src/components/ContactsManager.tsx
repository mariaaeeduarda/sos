import React, { useState } from 'react';
import { UserPlus, Trash2, Phone, Star, Shield, X, AlertCircle, Users, Send, PhoneCall, Check } from 'lucide-react';
import { EmergencyContact } from '../types';

interface ContactsManagerProps {
  contacts: EmergencyContact[];
  onSaveContacts: (newContacts: EmergencyContact[]) => void;
  onClose?: () => void;
}

export const ContactsManager: React.FC<ContactsManagerProps> = ({
  contacts,
  onSaveContacts,
  onClose,
}) => {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [relationship, setRelationship] = useState('Mãe');
  const [isPrimary, setIsPrimary] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [toastMsg, setToastMsg] = useState<string | null>(null);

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

  const getWhatsAppUrl = (rawPhone: string) => {
    const digits = getCleanPhoneDigits(rawPhone);
    const phone55 = digits.startsWith('55') && digits.length >= 12 ? digits : `55${digits}`;
    const msg = encodeURIComponent(
      `🚨 ALERTA DE EMERGÊNCIA (SOS MULHER) 🚨\nPreciso de apoio urgente! Por favor me responda ou retorne a ligação.`
    );
    return `https://api.whatsapp.com/send?phone=${phone55}&text=${msg}`;
  };

  const makeDirectPhoneCall = (rawPhone: string, contactName?: string) => {
    const telHref = getTelHref(rawPhone);
    if (telHref === '#') {
      setToastMsg('Número de telefone inválido para ligação.');
      setTimeout(() => setToastMsg(null), 3000);
      return;
    }

    try {
      window.location.href = telHref;
    } catch {
      // ignore
    }

    setToastMsg(`Discando para ${contactName || rawPhone}...`);
    setTimeout(() => setToastMsg(null), 4000);
  };

  const contactPerson = (c: EmergencyContact, mode: 'both' | 'whatsapp' | 'call') => {
    const cleanDigits = getCleanPhoneDigits(c.phone);
    if (!cleanDigits) {
      setToastMsg('Número de telefone inválido.');
      setTimeout(() => setToastMsg(null), 3000);
      return;
    }

    const waUrl = getWhatsAppUrl(c.phone);
    const telHref = getTelHref(c.phone);

    if (mode === 'both') {
      window.open(waUrl, '_blank');
      try {
        window.location.href = telHref;
      } catch {
        // ignore
      }
      setToastMsg(`WhatsApp aberto e discando para ${c.name}...`);
    } else if (mode === 'whatsapp') {
      window.open(waUrl, '_blank');
      setToastMsg(`WhatsApp aberto com ${c.name}.`);
    } else if (mode === 'call') {
      makeDirectPhoneCall(c.phone, c.name);
    }

    setTimeout(() => setToastMsg(null), 4000);
  };

  const handleAddContact = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setErrorMsg('Informe o nome do contato de confiança.');
      return;
    }
    const cleanPhone = phone.replace(/\D/g, '');
    if (cleanPhone.length < 8) {
      setErrorMsg('Informe um número de telefone com DDD válido.');
      return;
    }

    const newContact: EmergencyContact = {
      id: Date.now().toString(),
      name: name.trim(),
      phone: phone.trim(),
      relationship: relationship.trim(),
      isPrimary: isPrimary || contacts.length === 0,
    };

    let updated = [...contacts];
    if (newContact.isPrimary) {
      updated = updated.map((c) => ({ ...c, isPrimary: false }));
    }
    updated.push(newContact);

    onSaveContacts(updated);
    setName('');
    setPhone('');
    setRelationship('Mãe');
    setIsPrimary(false);
    setErrorMsg('');
  };

  const handleDelete = (id: string) => {
    const updated = contacts.filter((c) => c.id !== id);
    onSaveContacts(updated);
  };

  const handleSetPrimary = (id: string) => {
    const updated = contacts.map((c) => ({
      ...c,
      isPrimary: c.id === id,
    }));
    onSaveContacts(updated);
  };

  return (
    <div className="bg-white text-slate-800 rounded-3xl p-5 sm:p-6 border border-slate-200/80 max-w-lg mx-auto shadow-sm space-y-4">
      <div className="flex items-center justify-between pb-3 border-b border-slate-150">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-[#fce7f3] text-[#701a75] rounded-2xl border border-pink-200">
            <Users className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-bold text-base text-slate-900">Circles - Rede de Confiança</h3>
            <p className="text-xs text-slate-500">Contatos que recebem seu GPS em tempo real</p>
          </div>
        </div>
        {onClose && (
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-600 rounded-xl hover:bg-slate-100 transition"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Add New Contact Form */}
      <form onSubmit={handleAddContact} className="bg-slate-50 border border-slate-200/80 rounded-2xl p-4 space-y-3">
        <h4 className="font-semibold text-xs text-slate-800 flex items-center gap-1.5">
          <UserPlus className="w-3.5 h-3.5 text-[#701a75]" /> Adicionar Contato ao Círculo
        </h4>

        {errorMsg && (
          <div className="p-3 bg-rose-50 border border-rose-200 text-rose-800 rounded-xl text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
            <span>{errorMsg}</span>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <div>
            <label className="block text-[11px] font-medium text-slate-600 mb-1">Nome</label>
            <input
              type="text"
              placeholder="Ex: Maria"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:border-pink-300 transition"
            />
          </div>

          <div>
            <label className="block text-[11px] font-medium text-slate-600 mb-1">Telefone (com DDD)</label>
            <input
              type="tel"
              placeholder="(37) 99999-9999"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:border-pink-300 transition"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 items-center pt-0.5">
          <div>
            <label className="block text-[11px] font-medium text-slate-600 mb-1">Vínculo</label>
            <select
              value={relationship}
              onChange={(e) => setRelationship(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-xs text-slate-700 focus:outline-none focus:border-pink-300 transition cursor-pointer"
            >
              <option value="Mãe / Pai">Mãe / Pai</option>
              <option value="Irmã / Irmão">Irmã / Irmão</option>
              <option value="Amiga de Confiança">Amiga de Confiança</option>
              <option value="Vizinha de Confiança">Vizinha de Confiança</option>
              <option value="Advogada / Apoio">Advogada / Apoio</option>
              <option value="Outro">Outro</option>
            </select>
          </div>

          <div className="flex items-center gap-2 pt-3 sm:pt-4">
            <input
              type="checkbox"
              id="isPrimaryCheck"
              checked={isPrimary}
              onChange={(e) => setIsPrimary(e.target.checked)}
              className="w-4 h-4 accent-[#701a75] rounded"
            />
            <label htmlFor="isPrimaryCheck" className="text-xs text-slate-700 font-medium cursor-pointer select-none">
              Contato Principal
            </label>
          </div>
        </div>

        <button
          type="submit"
          className="w-full bg-[#fce7f3] hover:bg-pink-200 text-[#831843] border border-pink-200 font-bold py-2.5 rounded-2xl text-xs transition shadow-xs mt-1"
        >
          Salvar no Círculo de Confiança
        </button>
      </form>

      {/* Toast Feedback */}
      {toastMsg && (
        <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-2xl text-xs flex items-center gap-2 shadow-xs">
          <Check className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{toastMsg}</span>
        </div>
      )}

      {/* Saved Contacts List */}
      <div className="space-y-2">
        <h4 className="font-bold text-xs text-slate-700">
          Contatos no Círculo ({contacts.length})
        </h4>

        {contacts.length === 0 ? (
          <div className="text-center py-6 text-slate-500 bg-slate-50 rounded-2xl border border-dashed border-slate-200 text-xs p-4">
            Nenhum contato cadastrado. Adicione pelo menos 1 contato para receber seus alertas.
          </div>
        ) : (
          contacts.map((c) => (
            <div
              key={c.id}
              className={`p-3.5 rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition ${
                c.isPrimary ? 'bg-pink-50/50 border-pink-200' : 'bg-slate-50 border-slate-200/80'
              }`}
            >
              <div className="flex items-center gap-3">
                <div className={`p-2.5 rounded-xl ${c.isPrimary ? 'bg-[#701a75] text-white' : 'bg-white text-slate-700 border border-slate-200'}`}>
                  <Phone className="w-4 h-4" />
                </div>
                <div>
                  <div className="flex items-center gap-1.5">
                    <span className="font-bold text-xs text-slate-900">{c.name}</span>
                    {c.isPrimary && (
                      <span className="bg-[#fce7f3] border border-pink-200 text-[#831843] text-[10px] font-bold px-2 py-0.2 rounded-full flex items-center gap-0.5">
                        <Star className="w-2.5 h-2.5 fill-[#831843] text-[#831843]" /> Principal
                      </span>
                    )}
                  </div>
                  <div className="text-[11px] text-slate-500 mt-0.5">
                    {c.phone} • <span className="font-medium text-slate-600">{c.relationship}</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between sm:justify-end gap-1.5 pt-1 sm:pt-0 border-t sm:border-t-0 border-slate-200/60">
                <button
                  type="button"
                  onClick={() => contactPerson(c, 'both')}
                  className="bg-emerald-600 hover:bg-emerald-700 text-white px-2.5 py-1.5 rounded-xl text-[11px] font-semibold flex items-center gap-1 shadow-xs transition"
                  title="Enviar WhatsApp e Ligar"
                >
                  <Send className="w-3 h-3" />
                  <PhoneCall className="w-3 h-3" />
                  <span>WhatsApp + Ligar</span>
                </button>

                <a
                  href={getTelHref(c.phone)}
                  onClick={(e) => {
                    e.stopPropagation();
                    makeDirectPhoneCall(c.phone, c.name);
                  }}
                  className="bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-300 px-2.5 py-1.5 rounded-xl text-[11px] font-semibold flex items-center gap-1 transition"
                  title="Ligar Imediatamente"
                >
                  <Phone className="w-3.5 h-3.5 text-emerald-700" />
                  <span>Ligar</span>
                </a>

                {!c.isPrimary && (
                  <button
                    onClick={() => handleSetPrimary(c.id)}
                    className="p-2 text-slate-400 hover:text-[#701a75] hover:bg-slate-200/60 rounded-xl transition"
                    title="Definir como Principal"
                  >
                    <Star className="w-3.5 h-3.5" />
                  </button>
                )}
                <button
                  onClick={() => handleDelete(c.id)}
                  className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition"
                  title="Excluir Contato"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {onClose && (
        <div className="mt-4 pt-3 border-t border-slate-150 text-right">
          <button
            onClick={onClose}
            className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium px-4 py-2 rounded-2xl text-xs transition"
          >
            Fechar
          </button>
        </div>
      )}
    </div>
  );
};
