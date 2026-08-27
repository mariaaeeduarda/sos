import React from 'react';
import { ShieldAlert, LogOut, MessageCircle, AlertTriangle, PhoneCall } from 'lucide-react';
import { AppUser } from '../types';

interface BlockedUserScreenProps {
  user: AppUser;
  onLogout: () => void;
}

export function BlockedUserScreen({ user, onLogout }: BlockedUserScreenProps) {
  return (
    <div className="min-h-[100dvh] bg-slate-900 text-slate-100 flex items-center justify-center p-4">
      <div className="bg-slate-800 border border-slate-700/80 rounded-3xl w-full max-w-md p-6 sm:p-8 shadow-2xl space-y-6 text-center">
        <div className="w-16 h-16 rounded-3xl bg-rose-500/10 border border-rose-500/20 text-rose-500 flex items-center justify-center mx-auto shadow-inner">
          <ShieldAlert className="w-8 h-8" />
        </div>

        <div className="space-y-2">
          <h2 className="text-xl font-bold text-white tracking-tight">Conta Temporariamente Suspensa</h2>
          <p className="text-xs text-slate-400">
            O acesso da sua conta (<strong>{user.email}</strong>) foi bloqueado pela equipe de segurança do aplicativo.
          </p>
        </div>

        {user.blockedReason && (
          <div className="p-4 bg-slate-900/80 border border-slate-700 rounded-2xl text-left space-y-1">
            <span className="text-[11px] font-bold text-rose-400 uppercase tracking-wider block flex items-center gap-1">
              <AlertTriangle className="w-3 h-3" /> Motivo informado pela Administração
            </span>
            <p className="text-xs text-slate-300">{user.blockedReason}</p>
          </div>
        )}

        <div className="p-4 bg-slate-700/30 rounded-2xl text-xs text-slate-400 space-y-2 text-left">
          <div className="font-bold text-slate-300">Canais de Emergência e Suporte:</div>
          <div className="flex items-center gap-2 text-slate-300">
            <PhoneCall className="w-3.5 h-3.5 text-pink-400" />
            <span>Central de Atendimento à Mulher: <strong>Ligue 180</strong></span>
          </div>
          <div className="flex items-center gap-2 text-slate-300">
            <PhoneCall className="w-3.5 h-3.5 text-pink-400" />
            <span>Polícia Militar: <strong>Ligue 190</strong></span>
          </div>
        </div>

        <div className="pt-2 flex flex-col gap-2.5">
          <button
            onClick={onLogout}
            className="w-full py-3 bg-slate-700 hover:bg-slate-600 text-white rounded-2xl text-xs font-bold transition flex items-center justify-center gap-2 shadow-sm"
          >
            <LogOut className="w-4 h-4" />
            <span>Encerrar Sessão</span>
          </button>
        </div>
      </div>
    </div>
  );
}
