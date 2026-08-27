import React, { useState } from 'react';
import {
  X,
  Key,
  Shield,
  Check,
  AlertCircle,
  Loader2,
  CheckSquare,
  Square,
  Info
} from 'lucide-react';
import { AppUser, UserPermissions } from '../../types';
import { updateUserPermissions } from '../../lib/userService';

interface UserPermissionsModalProps {
  user: AppUser | null;
  currentUser: AppUser;
  onClose: () => void;
  onSuccess: () => void;
}

const PERMISSION_CONFIGS: {
  key: keyof UserPermissions;
  label: string;
  description: string;
  category: 'users' | 'admin' | 'data';
}[] = [
  {
    key: 'canViewUsers',
    label: 'Visualizar Usuários',
    description: 'Permite visualizar a lista e os detalhes dos usuários cadastrados.',
    category: 'users',
  },
  {
    key: 'canCreateUsers',
    label: 'Criar Novos Usuários',
    description: 'Permite cadastrar novas contas diretamente pelo painel administrativo.',
    category: 'users',
  },
  {
    key: 'canEditUsers',
    label: 'Editar Dados de Usuários',
    description: 'Permite alterar nome, e-mail, telefone e observações de usuários.',
    category: 'users',
  },
  {
    key: 'canBlockUsers',
    label: 'Bloquear e Desbloquear Usuários',
    description: 'Permite suspender ou reativar o acesso de usuários ao aplicativo.',
    category: 'users',
  },
  {
    key: 'canDeleteUsers',
    label: 'Excluir Usuários',
    description: 'Permite remover permanentemente contas de usuários (exceto Super Admin).',
    category: 'users',
  },
  {
    key: 'canManageRoles',
    label: 'Alterar Nível / Cargo (Roles)',
    description: 'Permite promover ou rebaixar entre Usuário e Administrador.',
    category: 'admin',
  },
  {
    key: 'canManagePermissions',
    label: 'Gerenciar Matriz de Permissões',
    description: 'Permite conceder ou revogar permissões individuais de outros usuários.',
    category: 'admin',
  },
  {
    key: 'canViewLogs',
    label: 'Visualizar Registros de Atividades (Audit Logs)',
    description: 'Permite auditar logins, exclusões, bloqueios e ações no sistema.',
    category: 'data',
  },
  {
    key: 'canExportData',
    label: 'Exportar Relatórios e Dados',
    description: 'Permite baixar relatórios em CSV/JSON da base de usuários.',
    category: 'data',
  },
];

export function UserPermissionsModal({
  user,
  currentUser,
  onClose,
  onSuccess,
}: UserPermissionsModalProps) {
  if (!user) return null;

  const [permissions, setPermissions] = useState<UserPermissions>({
    canViewUsers: user.permissions?.canViewUsers ?? false,
    canCreateUsers: user.permissions?.canCreateUsers ?? false,
    canEditUsers: user.permissions?.canEditUsers ?? false,
    canBlockUsers: user.permissions?.canBlockUsers ?? false,
    canDeleteUsers: user.permissions?.canDeleteUsers ?? false,
    canManageRoles: user.permissions?.canManageRoles ?? false,
    canManagePermissions: user.permissions?.canManagePermissions ?? false,
    canViewLogs: user.permissions?.canViewLogs ?? false,
    canExportData: user.permissions?.canExportData ?? false,
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const isSuperAdminEditing = currentUser.role === 'superadmin';
  const isTargetSuperAdmin = user.role === 'superadmin';

  const togglePermission = (key: keyof UserPermissions) => {
    if (isTargetSuperAdmin && !isSuperAdminEditing) return;
    setPermissions((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  const handleSelectAll = (select: boolean) => {
    if (isTargetSuperAdmin && !isSuperAdminEditing) return;
    setPermissions({
      canViewUsers: select,
      canCreateUsers: select,
      canEditUsers: select,
      canBlockUsers: select,
      canDeleteUsers: select,
      canManageRoles: select,
      canManagePermissions: select,
      canViewLogs: select,
      canExportData: select,
    });
  };

  const handleSave = async () => {
    setLoading(true);
    setError('');

    const actor = {
      id: currentUser.id,
      name: currentUser.name,
      email: currentUser.email,
      role: currentUser.role,
    };

    const res = await updateUserPermissions(user.id, permissions, actor);
    setLoading(false);

    if (res.success) {
      onSuccess();
      onClose();
    } else {
      setError(res.error || 'Falha ao salvar permissões.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-3xl w-full max-w-lg shadow-2xl border border-slate-200 overflow-hidden my-6">
        {/* Header */}
        <div className="p-6 bg-gradient-to-r from-slate-900 to-[#701a75] text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-white/10 border border-white/20 flex items-center justify-center font-bold">
              <Key className="w-5 h-5 text-white" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">Gerenciar Permissões</h3>
              <p className="text-xs text-white/80 font-mono">
                {user.name} ({user.role.toUpperCase()})
              </p>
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
        <div className="p-6 space-y-4 max-h-[65vh] overflow-y-auto">
          {error && (
            <div className="p-3.5 bg-rose-50 border border-rose-200 rounded-2xl text-xs font-semibold text-rose-800 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {isTargetSuperAdmin && (
            <div className="p-3.5 bg-purple-50 border border-purple-200 rounded-2xl text-xs text-purple-900 flex items-start gap-2.5">
              <Info className="w-4 h-4 text-purple-600 shrink-0 mt-0.5" />
              <div>
                <strong className="font-bold block">Conta de Super Administrador</strong>
                O Super Admin possui todas as permissões de acesso e governança ativas permanentemente por segurança.
              </div>
            </div>
          )}

          {/* Quick Select Buttons */}
          {!isTargetSuperAdmin && (
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                Matriz de Acesso
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleSelectAll(true)}
                  className="text-xs text-[#701a75] font-bold hover:underline"
                >
                  Marcar Todas
                </button>
                <span className="text-slate-300">|</span>
                <button
                  type="button"
                  onClick={() => handleSelectAll(false)}
                  className="text-xs text-slate-500 font-semibold hover:underline"
                >
                  Desmarcar Todas
                </button>
              </div>
            </div>
          )}

          {/* Permissions List */}
          <div className="space-y-2.5">
            {PERMISSION_CONFIGS.map((config) => {
              const isChecked = permissions[config.key];
              return (
                <div
                  key={config.key}
                  onClick={() => !isTargetSuperAdmin && togglePermission(config.key)}
                  className={`p-3.5 rounded-2xl border transition flex items-start gap-3 select-none ${
                    isTargetSuperAdmin
                      ? 'bg-slate-50 border-slate-200 opacity-80 cursor-default'
                      : isChecked
                      ? 'bg-pink-50/40 border-pink-200/80 cursor-pointer hover:bg-pink-50/70'
                      : 'bg-white border-slate-200 cursor-pointer hover:bg-slate-50'
                  }`}
                >
                  <div className="mt-0.5 shrink-0">
                    {isChecked ? (
                      <div className="w-5 h-5 rounded-lg bg-[#701a75] text-white flex items-center justify-center">
                        <Check className="w-3.5 h-3.5 stroke-[3]" />
                      </div>
                    ) : (
                      <div className="w-5 h-5 rounded-lg border-2 border-slate-300 bg-white" />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-xs font-bold text-slate-900 leading-tight">
                      {config.label}
                    </div>
                    <div className="text-[11px] text-slate-500 mt-0.5 leading-snug">
                      {config.description}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 bg-slate-50 border-t border-slate-100 flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="px-4 py-2.5 rounded-2xl text-xs font-semibold text-slate-600 hover:bg-slate-100 transition"
          >
            Cancelar
          </button>
          {!isTargetSuperAdmin && (
            <button
              type="button"
              onClick={handleSave}
              disabled={loading}
              className="px-5 py-2.5 rounded-2xl text-xs font-bold bg-[#701a75] hover:bg-[#58135c] text-white flex items-center gap-2 shadow-md shadow-pink-900/10 transition active:scale-95 disabled:opacity-50"
            >
              {loading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <>
                  <Key className="w-4 h-4" />
                  <span>Aplicar Permissões</span>
                </>
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
