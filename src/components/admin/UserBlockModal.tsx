import React, { useState } from 'react';
import { X, ShieldAlert, CheckCircle2, AlertTriangle, Loader2 } from 'lucide-react';
import { AppUser } from '../../types';
import { toggleBlockUser } from '../../lib/userService';

interface UserBlockModalProps {
  user: AppUser | null;
  currentUser: AppUser;
  onClose: () => void;
  onSuccess: () => void;
}

export function UserBlockModal({
  user,
  currentUser,
  onClose,
  onSuccess,
}: UserBlockModalProps) {
  if (!user) return null;

  const isCurrentlyBlocked = user.status === 'blocked';
  const [reason, setReason] = useState(user.blockedReason || '');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleAction = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    const actor = {
      id: currentUser.id,
      name: currentUser.name,
      email: currentUser.email,
      role: currentUser.role,
    };

    const willBlock = !isCurrentlyBlocked;
    const res = await toggleBlockUser(user.id, willBlock, reason, actor);
    setLoading(false);

    if (res.success) {
      onSuccess();
      onClose();
    } else {
      setError(res.error || 'Falha ao alterar status de bloqueio.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-3xl w-full max-w-md shadow-2xl border border-slate-200 overflow-hidden my-6">
        {/* Header */}
        <div
          className={`p-6 text-white flex items-center justify-between ${
            isCurrentlyBlocked
              ? 'bg-gradient-to-r from-emerald-800 to-teal-900'
              : 'bg-gradient-to-r from-rose-700 to-red-900'
          }`}
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-white/10 border border-white/20 flex items-center justify-center font-bold">
              {isCurrentlyBlocked ? (
                <CheckCircle2 className="w-5 h-5 text-white" />
              ) : (
                <ShieldAlert className="w-5 h-5 text-white" />
              )}
            </div>
            <div>
              <h3 className="text-base font-bold text-white">
                {isCurrentlyBlocked ? 'Desbloquear Usuário' : 'Bloquear Usuário'}
              </h3>
              <p className="text-xs text-white/80 font-mono">{user.name}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-white/70 hover:text-white p-1.5 rounded-xl hover:bg-white/10 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <form onSubmit={handleAction} className="p-6 space-y-4">
          {error && (
            <div className="p-3.5 bg-rose-50 border border-rose-200 rounded-2xl text-xs font-semibold text-rose-800 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <p className="text-xs text-slate-600 leading-relaxed">
            {isCurrentlyBlocked ? (
              <span>
                Ao desbloquear a conta de <strong>{user.name}</strong> ({user.email}), a usuária
                voltará a ter acesso total aos recursos do aplicativo e aos botões de segurança.
              </span>
            ) : (
              <span>
                Ao bloquear a conta de <strong>{user.name}</strong> ({user.email}), ela será
                desconectada e não poderá utilizar as funcionalidades do sistema até novo desbloqueio.
              </span>
            )}
          </p>

          {!isCurrentlyBlocked && (
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Motivo do Bloqueio (Registrado no Log de Auditoria)
              </label>
              <textarea
                rows={3}
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="Ex: Suspeita de uso indevido, solicitação judicial ou verificação de segurança..."
                className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-2xl text-xs font-medium text-slate-800 focus:outline-hidden focus:border-rose-500 focus:ring-2 focus:ring-rose-100 transition resize-none"
                required
              />
            </div>
          )}

          <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="px-4 py-2.5 rounded-2xl text-xs font-semibold text-slate-600 hover:bg-slate-100 transition"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={loading}
              className={`px-5 py-2.5 rounded-2xl text-xs font-bold text-white flex items-center gap-2 shadow-md transition active:scale-95 disabled:opacity-50 ${
                isCurrentlyBlocked
                  ? 'bg-emerald-600 hover:bg-emerald-700 shadow-emerald-900/15'
                  : 'bg-rose-600 hover:bg-rose-700 shadow-rose-900/20'
              }`}
            >
              {loading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : isCurrentlyBlocked ? (
                <>
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Confirmar Desbloqueio</span>
                </>
              ) : (
                <>
                  <ShieldAlert className="w-4 h-4" />
                  <span>Confirmar Bloqueio</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
