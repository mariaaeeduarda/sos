import React from 'react';
import {
  X,
  User,
  Mail,
  Phone,
  Shield,
  ShieldAlert,
  Calendar,
  Clock,
  CheckCircle2,
  AlertOctagon,
  Key,
  FileText,
  UserCheck
} from 'lucide-react';
import { AppUser } from '../../types';

interface UserDetailsModalProps {
  user: AppUser | null;
  onClose: () => void;
  onEdit: (user: AppUser) => void;
  onManagePermissions: (user: AppUser) => void;
}

export function UserDetailsModal({
  user,
  onClose,
  onEdit,
  onManagePermissions,
}: UserDetailsModalProps) {
  if (!user) return null;

  const formatDate = (isoStr?: string) => {
    if (!isoStr) return 'Não registrado';
    try {
      const d = new Date(isoStr);
      return d.toLocaleDateString('pt-BR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return isoStr;
    }
  };

  const getRoleBadge = (role: string) => {
    if (role === 'superadmin') {
      return (
        <span className="inline-flex items-center gap-1 bg-purple-100 text-purple-800 text-xs font-bold px-2.5 py-1 rounded-full border border-purple-200">
          <Shield className="w-3 h-3 text-purple-600 fill-purple-600/30" />
          SUPER ADMIN
        </span>
      );
    }
    if (role === 'admin') {
      return (
        <span className="inline-flex items-center gap-1 bg-blue-100 text-blue-800 text-xs font-bold px-2.5 py-1 rounded-full border border-blue-200">
          <Shield className="w-3 h-3 text-blue-600" />
          ADMIN
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 bg-slate-100 text-slate-700 text-xs font-medium px-2.5 py-1 rounded-full border border-slate-200">
        <User className="w-3 h-3 text-slate-500" />
        USUÁRIO
      </span>
    );
  };

  const getStatusBadge = (status: string) => {
    if (status === 'active') {
      return (
        <span className="inline-flex items-center gap-1 bg-emerald-50 text-emerald-700 text-xs font-semibold px-2.5 py-1 rounded-full border border-emerald-200">
          <CheckCircle2 className="w-3 h-3 text-emerald-600" />
          Ativo
        </span>
      );
    }
    if (status === 'blocked') {
      return (
        <span className="inline-flex items-center gap-1 bg-rose-50 text-rose-700 text-xs font-semibold px-2.5 py-1 rounded-full border border-rose-200">
          <AlertOctagon className="w-3 h-3 text-rose-600" />
          Bloqueado
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 bg-amber-50 text-amber-700 text-xs font-semibold px-2.5 py-1 rounded-full border border-amber-200">
        <Clock className="w-3 h-3 text-amber-600" />
        Pendente
      </span>
    );
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-3xl w-full max-w-lg shadow-2xl border border-slate-200 overflow-hidden my-6">
        {/* Header */}
        <div className="bg-gradient-to-r from-slate-900 to-[#701a75] p-6 text-white flex items-start justify-between">
          <div className="flex items-center gap-3.5">
            <div className="w-14 h-14 rounded-2xl bg-white/10 border border-white/20 flex items-center justify-center text-white font-bold text-xl backdrop-blur-md">
              {user.name ? user.name.charAt(0).toUpperCase() : <User className="w-7 h-7" />}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-lg font-bold text-white tracking-tight">{user.name}</h3>
              </div>
              <p className="text-xs text-white/80 font-mono mt-0.5">{user.email}</p>
              <div className="flex items-center gap-2 mt-2">
                {getRoleBadge(user.role)}
                {getStatusBadge(user.status)}
              </div>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-white/70 hover:text-white p-1 rounded-xl hover:bg-white/10 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6 space-y-5 max-h-[65vh] overflow-y-auto">
          {/* Blocked reason banner if blocked */}
          {user.status === 'blocked' && user.blockedReason && (
            <div className="p-4 bg-rose-50 border border-rose-200 rounded-2xl text-xs text-rose-800 flex items-start gap-2.5">
              <ShieldAlert className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              <div>
                <strong className="block font-bold">Motivo do Bloqueio:</strong>
                <span>{user.blockedReason}</span>
              </div>
            </div>
          )}

          {/* Core Info Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="p-3.5 bg-slate-50 border border-slate-200/80 rounded-2xl">
              <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block mb-1 flex items-center gap-1">
                <User className="w-3 h-3 text-slate-500" /> ID Único
              </span>
              <span className="text-xs font-mono font-bold text-slate-800 break-all">{user.id}</span>
            </div>

            <div className="p-3.5 bg-slate-50 border border-slate-200/80 rounded-2xl">
              <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block mb-1 flex items-center gap-1">
                <Phone className="w-3 h-3 text-slate-500" /> Telefone / WhatsApp
              </span>
              <span className="text-xs font-bold text-slate-800">
                {user.phone || user.phoneNumber || 'Não informado'}
              </span>
            </div>

            <div className="p-3.5 bg-slate-50 border border-slate-200/80 rounded-2xl">
              <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block mb-1 flex items-center gap-1">
                <Calendar className="w-3 h-3 text-slate-500" /> Data de Cadastro
              </span>
              <span className="text-xs font-bold text-slate-800">{formatDate(user.createdAt)}</span>
            </div>

            <div className="p-3.5 bg-slate-50 border border-slate-200/80 rounded-2xl">
              <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block mb-1 flex items-center gap-1">
                <Clock className="w-3 h-3 text-slate-500" /> Último Acesso
              </span>
              <span className="text-xs font-bold text-slate-800">{formatDate(user.lastLoginAt)}</span>
            </div>
          </div>

          {/* Permissions Matrix Overview */}
          <div className="p-4 bg-slate-50 border border-slate-200/80 rounded-2xl">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                <Key className="w-3.5 h-3.5 text-[#701a75]" />
                Permissões Ativas
              </span>
              <button
                onClick={() => {
                  onClose();
                  onManagePermissions(user);
                }}
                className="text-[11px] text-[#701a75] font-bold hover:underline"
              >
                Editar Permissões
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2 text-[11px]">
              <div className={`p-2 rounded-xl border flex items-center gap-1.5 ${user.permissions?.canViewUsers ? 'bg-emerald-50/50 border-emerald-200 text-emerald-900 font-medium' : 'bg-slate-100 border-slate-200 text-slate-400 line-through'}`}>
                <UserCheck className="w-3 h-3" /> Ver Usuários
              </div>
              <div className={`p-2 rounded-xl border flex items-center gap-1.5 ${user.permissions?.canCreateUsers ? 'bg-emerald-50/50 border-emerald-200 text-emerald-900 font-medium' : 'bg-slate-100 border-slate-200 text-slate-400 line-through'}`}>
                <User className="w-3 h-3" /> Criar Usuários
              </div>
              <div className={`p-2 rounded-xl border flex items-center gap-1.5 ${user.permissions?.canEditUsers ? 'bg-emerald-50/50 border-emerald-200 text-emerald-900 font-medium' : 'bg-slate-100 border-slate-200 text-slate-400 line-through'}`}>
                <FileText className="w-3 h-3" /> Editar Usuários
              </div>
              <div className={`p-2 rounded-xl border flex items-center gap-1.5 ${user.permissions?.canBlockUsers ? 'bg-emerald-50/50 border-emerald-200 text-emerald-900 font-medium' : 'bg-slate-100 border-slate-200 text-slate-400 line-through'}`}>
                <AlertOctagon className="w-3 h-3" /> Bloquear/Desbloquear
              </div>
              <div className={`p-2 rounded-xl border flex items-center gap-1.5 ${user.permissions?.canDeleteUsers ? 'bg-emerald-50/50 border-emerald-200 text-emerald-900 font-medium' : 'bg-slate-100 border-slate-200 text-slate-400 line-through'}`}>
                <ShieldAlert className="w-3 h-3" /> Excluir Usuários
              </div>
              <div className={`p-2 rounded-xl border flex items-center gap-1.5 ${user.permissions?.canViewLogs ? 'bg-emerald-50/50 border-emerald-200 text-emerald-900 font-medium' : 'bg-slate-100 border-slate-200 text-slate-400 line-through'}`}>
                <Clock className="w-3 h-3" /> Log de Atividades
              </div>
            </div>
          </div>

          {/* Notes if any */}
          {user.notes && (
            <div className="p-3.5 bg-amber-50/50 border border-amber-200/80 rounded-2xl">
              <span className="text-[11px] font-bold text-amber-900 block mb-1">Notas Administrativas:</span>
              <p className="text-xs text-amber-800">{user.notes}</p>
            </div>
          )}
        </div>

        {/* Footer actions */}
        <div className="p-4 bg-slate-50 border-t border-slate-100 flex items-center justify-end gap-2.5">
          <button
            onClick={onClose}
            className="px-4 py-2.5 rounded-2xl text-xs font-semibold text-slate-600 hover:bg-slate-200 transition"
          >
            Fechar
          </button>
          <button
            onClick={() => {
              onClose();
              onEdit(user);
            }}
            className="px-4 py-2.5 rounded-2xl text-xs font-bold bg-[#701a75] hover:bg-[#58135c] text-white transition shadow-sm"
          >
            Editar Usuário
          </button>
        </div>
      </div>
    </div>
  );
}
