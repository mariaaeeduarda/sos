import React, { useState } from 'react';
import { UserPlus, Trash2, Phone, Star, Shield, Check, X, AlertCircle } from 'lucide-react';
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
    <div className="bg-[#25162a] text-white rounded-3xl p-5 sm:p-6 border border-white/10 shadow-2xl max-w-lg mx-auto">
      <div className="flex items-center justify-between pb-4 border-b border-white/10 mb-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-pink-500/20 text-pink-400 rounded-2xl border border-pink-500/30">
            <Shield className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-bold text-lg text-white">Contatos de Confiança</h3>
            <p className="text-xs text-pink-200/60">Recebem seu GPS ao acionar o Botão de Pânico</p>
          </div>
        </div>
        {onClose && (
          <button
            onClick={onClose}
            className="p-2 text-pink-200/60 hover:text-white rounded-full hover:bg-white/10 transition"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* Add New Contact Form */}
      <form onSubmit={handleAddContact} className="bg-[#2d1b36] border border-white/5 rounded-3xl p-4 mb-5 space-y-3.5">
        <h4 className="font-bold text-xs uppercase tracking-wider text-pink-300 flex items-center gap-2">
          <UserPlus className="w-4 h-4 text-pink-400" /> + Adicionar Contato Seguro
        </h4>

        {errorMsg && (
          <div className="p-3 bg-rose-500/20 border border-rose-500/40 text-rose-200 rounded-2xl text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 flex-shrink-0 text-rose-400" />
            <span>{errorMsg}</span>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-medium text-pink-200/80 mb-1">Nome Completo</label>
            <input
              type="text"
              placeholder="Ex: Maria (Irmã)"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-[#25162a] border border-white/10 rounded-2xl text-xs text-white placeholder-pink-200/40 focus:outline-none focus:border-pink-500/60 transition"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-pink-200/80 mb-1">Telefone (com DDD)</label>
            <input
              type="tel"
              placeholder="(37) 99999-9999"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-[#25162a] border border-white/10 rounded-2xl text-xs text-white placeholder-pink-200/40 focus:outline-none focus:border-pink-500/60 transition"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-center pt-1">
          <div>
            <label className="block text-xs font-medium text-pink-200/80 mb-1">Vínculo de Confiança</label>
            <select
              value={relationship}
              onChange={(e) => setRelationship(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-[#25162a] border border-white/10 rounded-2xl text-xs text-white focus:outline-none focus:border-pink-500/60 transition cursor-pointer"
            >
              <option value="Mãe / Pai" className="bg-[#25162a]">Mãe / Pai</option>
              <option value="Irmã / Irmão" className="bg-[#25162a]">Irmã / Irmão</option>
              <option value="Amiga de Confiança" className="bg-[#25162a]">Amiga de Confiança</option>
              <option value="Vizinha de Confiança" className="bg-[#25162a]">Vizinha de Confiança</option>
              <option value="Advogada / Apoio" className="bg-[#25162a]">Advogada / Apoio</option>
              <option value="Outro" className="bg-[#25162a]">Outro</option>
            </select>
          </div>

          <div className="flex items-center gap-2 pt-4 sm:pt-0">
            <input
              type="checkbox"
              id="isPrimaryCheck"
              checked={isPrimary}
              onChange={(e) => setIsPrimary(e.target.checked)}
              className="w-4 h-4 accent-pink-500 rounded focus:ring-pink-500"
            />
            <label htmlFor="isPrimaryCheck" className="text-xs text-pink-200/90 font-medium cursor-pointer">
              Contato Principal de Urgência
            </label>
          </div>
        </div>

        <button
          type="submit"
          className="w-full bg-gradient-to-r from-pink-500 to-purple-600 hover:from-pink-600 hover:to-purple-700 text-white font-bold py-2.5 rounded-2xl text-xs transition shadow-md mt-2"
        >
          Salvar Contato de Confiança
        </button>
      </form>

      {/* Saved Contacts List */}
      <div className="space-y-3">
        <h4 className="font-bold text-xs uppercase tracking-wider text-pink-200/60">
          Contatos Cadastrados ({contacts.length})
        </h4>

        {contacts.length === 0 ? (
          <div className="text-center py-6 text-pink-200/50 bg-[#2d1b36] rounded-2xl border border-dashed border-white/10 text-xs p-4">
            Nenhum contato salvo ainda. Adicione pelo menos 1 número de confiança para receber alertas de pânico com seu GPS em Nova Serrana e região.
          </div>
        ) : (
          contacts.map((c) => (
            <div
              key={c.id}
              className={`p-4 rounded-2xl border flex items-center justify-between transition ${
                c.isPrimary ? 'bg-[#381a3e] border-pink-500/40 shadow-lg' : 'bg-[#2d1b36] border-white/5'
              }`}
            >
              <div className="flex items-center gap-3.5">
                <div className={`p-2.5 rounded-xl ${c.isPrimary ? 'bg-gradient-to-br from-pink-500 to-purple-600 text-white' : 'bg-[#25162a] text-pink-300 border border-white/5'}`}>
                  <Phone className="w-4 h-4" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-sm text-white">{c.name}</span>
                    {c.isPrimary && (
                      <span className="bg-pink-500/20 border border-pink-500/30 text-pink-300 text-[10px] font-extrabold px-2 py-0.5 rounded-full flex items-center gap-1">
                        <Star className="w-3 h-3 fill-pink-400 text-pink-400" /> Principal
                      </span>
                    )}
                  </div>
                  <div className="text-xs text-pink-200/60 mt-0.5">
                    {c.phone} • <span className="text-pink-300 font-medium">{c.relationship}</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-1">
                {!c.isPrimary && (
                  <button
                    onClick={() => handleSetPrimary(c.id)}
                    className="p-1.5 text-pink-200/50 hover:text-pink-300 transition"
                    title="Definir como Principal"
                  >
                    <Star className="w-4 h-4" />
                  </button>
                )}
                <button
                  onClick={() => handleDelete(c.id)}
                  className="p-1.5 text-pink-200/50 hover:text-rose-400 transition"
                  title="Excluir Contato"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {onClose && (
        <div className="mt-6 pt-4 border-t border-white/10 text-right">
          <button
            onClick={onClose}
            className="bg-[#2d1b36] hover:bg-[#3a2245] text-white font-semibold px-6 py-2.5 rounded-2xl text-xs border border-white/10 transition"
          >
            Concluir
          </button>
        </div>
      )}
    </div>
  );
};
