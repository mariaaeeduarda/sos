import React from 'react';
import { EmergencyContact } from '../types';
import { CirclesView } from './CirclesView';
import { X } from 'lucide-react';

interface ContactsManagerProps {
  contacts: EmergencyContact[];
  onSaveContacts: (contacts: EmergencyContact[]) => void;
  onClose: () => void;
}

export const ContactsManager: React.FC<ContactsManagerProps> = ({
  contacts,
  onSaveContacts,
  onClose,
}) => {
  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-[#f8fafc] rounded-3xl p-5 max-w-md w-full max-h-[90vh] overflow-y-auto shadow-2xl space-y-4">
        <div className="flex items-center justify-between pb-2 border-b border-slate-200">
          <h3 className="font-black text-base text-slate-900">Gerenciar Rede de Confiança</h3>
          <button onClick={onClose} className="p-1.5 text-slate-400 hover:text-slate-700">
            <X className="w-5 h-5" />
          </button>
        </div>

        <CirclesView contacts={contacts} onUpdateContacts={onSaveContacts} />
      </div>
    </div>
  );
};
