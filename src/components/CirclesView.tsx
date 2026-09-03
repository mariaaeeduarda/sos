import React, { useState } from 'react';
import { EmergencyContact } from '../types';
import {
  Users,
  UserPlus,
  Phone,
  MessageCircle,
  Battery,
  Shield,
  Star,
  Trash2,
  Edit2,
  CheckCircle2,
  AlertCircle,
  X
} from 'lucide-react';

interface CirclesViewProps {
  contacts: EmergencyContact[];
  onUpdateContacts: (contacts: EmergencyContact[]) => void;
}

export const CirclesView: React.FC<CirclesViewProps> = ({
  contacts,
  onUpdateContacts,
}) => {
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingContact, setEditingContact] = useState<EmergencyContact | null>(null);

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [relationship, setRelationship] = useState('Amiga(o)');
  const [isPrimary, setIsPrimary] = useState(false);

  const openAdd = () => {
    setName('');
    setPhone('');
    setRelationship('Amiga(o)');
    setIsPrimary(contacts.length === 0);
    setEditingContact(null);
    setShowAddModal(true);
  };

  const openEdit = (contact: EmergencyContact) => {
    setName(contact.name);
    setPhone(contact.phone);
    setRelationship(contact.relationship);
    setIsPrimary(!!contact.isPrimary);
    setEditingContact(contact);
    setShowAddModal(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim()) return;

    let updatedList = [...contacts];

    if (editingContact) {
      updatedList = updatedList.map((c) =>
        c.id === editingContact.id
          ? {
              ...c,
              name: name.trim(),
              phone: phone.trim(),
              relationship,
              isPrimary,
            }
          : isPrimary
          ? { ...c, isPrimary: false }
          : c
      );
    } else {
      const newContact: EmergencyContact = {
        id: Date.now().toString(),
        name: name.trim(),
        phone: phone.trim(),
        relationship,
        isPrimary,
        batteryLevel: Math.floor(Math.random() * 30) + 70,
        lastSeen: 'Ativo agora',
        statusColor: 'emerald',
      };

      if (isPrimary) {
        updatedList = updatedList.map((c) => ({ ...c, isPrimary: false }));
      }
      updatedList.push(newContact);
    }

    onUpdateContacts(updatedList);
    setShowAddModal(false);
  };

  const handleDelete = (id: string) => {
    onUpdateContacts(contacts.filter((c) => c.id !== id));
  };

  const handleTestWhatsApp = (c: EmergencyContact) => {
    const cleanPhone = c.phone.replace(/\D/g, '');
    const msg = `Olá ${c.name}! Este é um teste do aplicativo SOS Mulher. Você foi adicionada(o) como meu contato de confiança para alertas de segurança.`;
    const url = `https://api.whatsapp.com/send?phone=${cleanPhone.startsWith('55') ? cleanPhone : '55' + cleanPhone}&text=${encodeURIComponent(msg)}`;
    window.open(url, '_blank');
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-black text-slate-900 flex items-center gap-2">
            <Users className="w-6 h-6 text-[#701a75]" />
            <span>Círculo de Confiança</span>
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Pessoas que receberão seus avisos de GPS em caso de perigo.
          </p>
        </div>

        <button
          onClick={openAdd}
          className="bg-[#701a75] hover:bg-[#58135c] text-white font-bold px-3.5 py-2 rounded-2xl text-xs flex items-center gap-1.5 shadow-md shadow-pink-200 active:scale-95 transition"
        >
          <UserPlus className="w-4 h-4" />
          <span>Adicionar</span>
        </button>
      </div>

      {/* Contacts List */}
      {contacts.length === 0 ? (
        <div className="bg-white rounded-3xl p-8 border border-dashed border-pink-300 text-center space-y-4">
          <div className="w-16 h-16 rounded-full bg-pink-50 text-[#701a75] flex items-center justify-center mx-auto">
            <Users className="w-8 h-8" />
          </div>
          <div>
            <h3 className="font-bold text-sm text-slate-900">
              Nenhum contato de confiança cadastrado
            </h3>
            <p className="text-xs text-slate-500 max-w-xs mx-auto mt-1">
              Adicione pelo menos 2 pessoas (mãe, irmã, melhor amiga) para que o botão de pânico tenha para quem enviar o alerta.
            </p>
          </div>
          <button
            onClick={openAdd}
            className="bg-gradient-to-r from-[#701a75] to-[#db2777] text-white font-bold px-5 py-2.5 rounded-2xl text-xs shadow-md"
          >
            Adicionar Primeiro Contato
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {contacts.map((contact) => (
            <div
              key={contact.id}
              className="bg-white rounded-3xl p-4 border border-slate-200/80 shadow-xs space-y-3 transition hover:border-pink-200"
            >
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-pink-100 to-purple-100 text-[#701a75] font-black text-lg flex items-center justify-center border border-pink-200">
                    {contact.name.charAt(0).toUpperCase()}
                  </div>

                  <div>
                    <div className="flex items-center gap-2">
                      <h4 className="font-extrabold text-sm text-slate-900">
                        {contact.name}
                      </h4>
                      {contact.isPrimary && (
                        <span className="text-[10px] font-extrabold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-full border border-amber-200 flex items-center gap-0.5">
                          <Star className="w-2.5 h-2.5 fill-amber-500 text-amber-500" /> Principal
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-500">{contact.relationship} • {contact.phone}</p>
                  </div>
                </div>

                <div className="flex items-center gap-1">
                  <button
                    onClick={() => openEdit(contact)}
                    className="p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-xl min-w-[36px] min-h-[36px] flex items-center justify-center touch-manipulation"
                    title="Editar"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => handleDelete(contact.id)}
                    className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl min-w-[36px] min-h-[36px] flex items-center justify-center touch-manipulation"
                    title="Excluir"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-xs">
                <div className="flex items-center gap-2 text-[11px] text-emerald-700 font-medium">
                  <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                  <span>Pronto para receber alertas</span>
                </div>

                <div className="flex items-center gap-1.5">
                  <a
                    href={`tel:${contact.phone.replace(/\D/g, '')}`}
                    className="p-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl min-w-[40px] min-h-[40px] flex items-center justify-center touch-manipulation active:scale-95"
                    title="Ligar"
                  >
                    <Phone className="w-3.5 h-3.5" />
                  </a>
                  <button
                    onClick={() => handleTestWhatsApp(contact)}
                    className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-3.5 py-2 rounded-xl text-xs flex items-center gap-1.5 shadow-xs min-h-[40px] touch-manipulation active:scale-95"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    <span>WhatsApp</span>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add / Edit Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4">
          <div className="bg-white rounded-3xl p-5 max-w-sm w-full shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-sm text-slate-900">
                {editingContact ? 'Editar Contato' : 'Novo Contato de Confiança'}
              </h3>
              <button
                onClick={() => setShowAddModal(false)}
                className="p-2 text-slate-400 hover:text-slate-600 rounded-full min-w-[36px] min-h-[36px] flex items-center justify-center touch-manipulation"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Nome Completo:
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Ex: Ana Silva"
                  className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-3.5 py-3 text-[16px] sm:text-xs focus:outline-none focus:border-[#701a75]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  WhatsApp com DDD:
                </label>
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="(11) 98765-4321"
                  className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-3.5 py-3 text-[16px] sm:text-xs focus:outline-none focus:border-[#701a75]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Parentesco / Relação:
                </label>
                <select
                  value={relationship}
                  onChange={(e) => setRelationship(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-3.5 py-3 text-[16px] sm:text-xs focus:outline-none focus:border-[#701a75]"
                >
                  <option value="Amiga(o)">Amiga(o)</option>
                  <option value="Mãe / Pai">Mãe / Pai</option>
                  <option value="Irmã / Irmão">Irmã / Irmão</option>
                  <option value="Filha / Filho">Filha / Filho</option>
                  <option value="Vizinha de Confiança">Vizinha de Confiança</option>
                  <option value="Outro Familiar">Outro Familiar</option>
                </select>
              </div>

              <div className="flex items-center gap-2 pt-1">
                <input
                  type="checkbox"
                  id="primaryCheck"
                  checked={isPrimary}
                  onChange={(e) => setIsPrimary(e.target.checked)}
                  className="w-4 h-4 text-[#701a75] rounded focus:ring-pink-500"
                />
                <label htmlFor="primaryCheck" className="text-xs font-medium text-slate-700">
                  Marcar como contato principal de emergência
                </label>
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="flex-1 bg-slate-100 text-slate-700 font-bold py-3 rounded-2xl text-xs min-h-[44px] touch-manipulation active:scale-95"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="flex-1 bg-[#701a75] hover:bg-[#58135c] text-white font-bold py-3 rounded-2xl text-xs shadow-md min-h-[44px] touch-manipulation active:scale-95"
                >
                  Salvar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
