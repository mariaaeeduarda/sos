import React, { useState, useEffect } from 'react';
import {
  Shield,
  Users,
  UserCheck,
  UserX,
  Clock,
  ShieldCheck,
  UserPlus,
  Search,
  Filter,
  Eye,
  Edit,
  Lock,
  Unlock,
  Trash2,
  Key,
  FileSpreadsheet,
  ArrowLeft,
  LogOut,
  RefreshCw,
  MoreVertical,
  Activity,
  CheckCircle2,
  AlertOctagon,
  Sparkles,
  Phone,
  Mail,
  Calendar,
  Layers,
  ChevronRight
} from 'lucide-react';
import { AppUser, UserRole, UserStatus } from '../../types';
import { subscribeAllUsers } from '../../lib/userService';
import { UserDetailsModal } from './UserDetailsModal';
import { UserEditModal } from './UserEditModal';
import { UserCreateModal } from './UserCreateModal';
import { UserPermissionsModal } from './UserPermissionsModal';
import { UserBlockModal } from './UserBlockModal';
import { UserDeleteModal } from './UserDeleteModal';
import { AuditLogsView } from './AuditLogsView';

interface AdminDashboardProps {
  currentUser: AppUser;
  onExitAdmin: () => void;
  onLogout: () => void;
}

export type AdminViewTab = 'USERS' | 'LOGS';

export function AdminDashboard({
  currentUser,
  onExitAdmin,
  onLogout,
}: AdminDashboardProps) {
  const [users, setUsers] = useState<AppUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<AdminViewTab>('USERS');

  // Search & Filter state
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'active' | 'blocked' | 'pending' | 'admin' | 'user'>('ALL');

  // Modals state
  const [selectedUserForDetails, setSelectedUserForDetails] = useState<AppUser | null>(null);
  const [selectedUserForEdit, setSelectedUserForEdit] = useState<AppUser | null>(null);
  const [selectedUserForPermissions, setSelectedUserForPermissions] = useState<AppUser | null>(null);
  const [selectedUserForBlock, setSelectedUserForBlock] = useState<AppUser | null>(null);
  const [selectedUserForDelete, setSelectedUserForDelete] = useState<AppUser | null>(null);
  const [showCreateModal, setShowCreateModal] = useState(false);

  // Subscribe to real-time users list
  useEffect(() => {
    const unsubscribe = subscribeAllUsers((updatedUsers) => {
      setUsers(updatedUsers);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  // Stats Calculations
  const totalUsers = users.length;
  const activeUsers = users.filter((u) => u.status === 'active').length;
  const blockedUsers = users.filter((u) => u.status === 'blocked').length;
  const pendingUsers = users.filter((u) => u.status === 'pending').length;
  const adminUsers = users.filter((u) => u.role === 'admin' || u.role === 'superadmin').length;

  const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString();
  const newUsersCount = users.filter((u) => u.createdAt >= sevenDaysAgo).length;

  // Filtered Users List
  const filteredUsers = users.filter((u) => {
    // Status/Role Filter
    if (statusFilter === 'active' && u.status !== 'active') return false;
    if (statusFilter === 'blocked' && u.status !== 'blocked') return false;
    if (statusFilter === 'pending' && u.status !== 'pending') return false;
    if (statusFilter === 'admin' && u.role !== 'admin' && u.role !== 'superadmin') return false;
    if (statusFilter === 'user' && u.role !== 'user') return false;

    // Search Term Filter
    if (!searchTerm.trim()) return true;
    const term = searchTerm.toLowerCase();
    const nameMatch = u.name?.toLowerCase().includes(term);
    const emailMatch = u.email?.toLowerCase().includes(term);
    const phoneMatch = (u.phone || u.phoneNumber || '').toLowerCase().includes(term);

    return nameMatch || emailMatch || phoneMatch;
  });

  const formatDate = (isoStr?: string) => {
    if (!isoStr) return '-';
    try {
      const d = new Date(isoStr);
      return d.toLocaleDateString('pt-BR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
      });
    } catch {
      return isoStr;
    }
  };

  const getRoleBadge = (role: UserRole) => {
    if (role === 'superadmin') {
      return (
        <span className="inline-flex items-center gap-1 bg-purple-100 text-purple-800 text-[10px] font-bold px-2 py-0.5 rounded-full border border-purple-200 uppercase">
          <Shield className="w-3 h-3 text-purple-600 fill-purple-600/30" />
          SUPER ADMIN
        </span>
      );
    }
    if (role === 'admin') {
      return (
        <span className="inline-flex items-center gap-1 bg-blue-100 text-blue-800 text-[10px] font-bold px-2 py-0.5 rounded-full border border-blue-200 uppercase">
          <Shield className="w-3 h-3 text-blue-600" />
          ADMIN
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 bg-slate-100 text-slate-700 text-[10px] font-semibold px-2 py-0.5 rounded-full border border-slate-200 uppercase">
        USUÁRIO
      </span>
    );
  };

  const getStatusBadge = (status: UserStatus) => {
    if (status === 'active') {
      return (
        <span className="inline-flex items-center gap-1 bg-emerald-50 text-emerald-700 text-[11px] font-bold px-2 py-0.5 rounded-full border border-emerald-200">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
          Ativo
        </span>
      );
    }
    if (status === 'blocked') {
      return (
        <span className="inline-flex items-center gap-1 bg-rose-50 text-rose-700 text-[11px] font-bold px-2 py-0.5 rounded-full border border-rose-200">
          <span className="w-1.5 h-1.5 rounded-full bg-rose-500"></span>
          Bloqueado
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 bg-amber-50 text-amber-700 text-[11px] font-bold px-2 py-0.5 rounded-full border border-amber-200">
        <span className="w-1.5 h-1.5 rounded-full bg-amber-500"></span>
        Pendente
      </span>
    );
  };

  const exportUsersCsv = () => {
    if (filteredUsers.length === 0) return;
    const headers = ['ID', 'Nome', 'E-mail', 'Telefone', 'Tipo', 'Status', 'Data de Cadastro', 'Último Acesso'];
    const rows = filteredUsers.map((u) => [
      `"${u.id}"`,
      `"${u.name}"`,
      `"${u.email}"`,
      `"${u.phone || u.phoneNumber || ''}"`,
      `"${u.role.toUpperCase()}"`,
      `"${u.status.toUpperCase()}"`,
      `"${u.createdAt}"`,
      `"${u.lastLoginAt || ''}"`,
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,\uFEFF' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `usuarios_sosmulher_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="min-h-[100dvh] bg-[#f4f6fb] text-slate-800 flex flex-col selection:bg-pink-200">
      {/* Top Administrative Bar */}
      <header className="bg-slate-900 text-white border-b border-slate-800 sticky top-0 z-40 shadow-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between gap-3">
          {/* Brand & Area indicator */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-[#701a75] to-[#db2777] flex items-center justify-center font-black text-white shadow-md shadow-pink-950/40">
              <Shield className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="font-bold text-sm sm:text-base text-white tracking-tight">SOS MULHER</h1>
                <span className="bg-pink-500/20 text-pink-300 text-[10px] font-mono font-bold px-2 py-0.5 rounded-full border border-pink-500/30">
                  PAINEL DE GOVERNANÇA
                </span>
              </div>
              <p className="text-[11px] text-slate-400 hidden sm:block">
                Sistema de Gerenciamento e Controle de Acesso
              </p>
            </div>
          </div>

          {/* Current Admin User Profile & Actions */}
          <div className="flex items-center gap-2.5">
            <div className="hidden md:flex flex-col text-right">
              <span className="text-xs font-bold text-slate-100">{currentUser.name}</span>
              <span className="text-[10px] text-purple-400 font-bold uppercase">{currentUser.role}</span>
            </div>

            <button
              onClick={onExitAdmin}
              className="bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold px-3 py-1.5 rounded-xl text-xs flex items-center gap-1.5 transition border border-slate-700 shadow-xs"
              title="Voltar para a visualização comum do aplicativo"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Voltar ao App</span>
            </button>

            <button
              onClick={onLogout}
              className="p-2 bg-slate-800 hover:bg-rose-900/50 text-slate-400 hover:text-rose-300 rounded-xl transition border border-slate-700"
              title="Encerrar sessão administrativa"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Admin Body */}
      <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 py-6 flex-1 flex flex-col gap-6">
        {/* Navigation Tabs between Users & Audit Logs */}
        <div className="flex items-center justify-between border-b border-slate-200 pb-3">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setActiveTab('USERS')}
              className={`px-4 py-2 rounded-2xl text-xs font-bold transition flex items-center gap-2 ${
                activeTab === 'USERS'
                  ? 'bg-slate-900 text-white shadow-md'
                  : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200/80'
              }`}
            >
              <Users className="w-4 h-4" />
              <span>Gestão de Usuários</span>
              <span className="bg-white/20 text-current text-[10px] px-1.5 py-0.2 rounded-full font-mono">
                {totalUsers}
              </span>
            </button>

            <button
              onClick={() => setActiveTab('LOGS')}
              className={`px-4 py-2 rounded-2xl text-xs font-bold transition flex items-center gap-2 ${
                activeTab === 'LOGS'
                  ? 'bg-slate-900 text-white shadow-md'
                  : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200/80'
              }`}
            >
              <Activity className="w-4 h-4" />
              <span>Log de Atividades</span>
            </button>
          </div>

          {activeTab === 'USERS' && (
            <div className="flex items-center gap-2">
              <button
                onClick={exportUsersCsv}
                disabled={filteredUsers.length === 0}
                className="hidden sm:flex items-center gap-1.5 px-3 py-2 bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 font-semibold rounded-2xl text-xs transition shadow-xs disabled:opacity-50"
                title="Exportar base em CSV"
              >
                <FileSpreadsheet className="w-3.5 h-3.5 text-slate-500" />
                <span>Exportar</span>
              </button>

              <button
                onClick={() => setShowCreateModal(true)}
                className="px-4 py-2 rounded-2xl text-xs font-bold bg-[#701a75] hover:bg-[#58135c] text-white flex items-center gap-1.5 transition shadow-md shadow-pink-950/10 active:scale-95"
              >
                <UserPlus className="w-4 h-4" />
                <span>Novo Usuário</span>
              </button>
            </div>
          )}
        </div>

        {/* View Mode: Audit Logs */}
        {activeTab === 'LOGS' && <AuditLogsView />}

        {/* View Mode: Users Management */}
        {activeTab === 'USERS' && (
          <div className="space-y-6">
            {/* Dashboard 6 Stats Cards */}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
              {/* Stat 1: Total */}
              <div className="bg-white p-4 rounded-3xl border border-slate-200/80 shadow-xs flex flex-col justify-between">
                <div className="flex items-center justify-between text-slate-400 mb-2">
                  <span className="text-[11px] font-bold uppercase tracking-wider">Total</span>
                  <Users className="w-4 h-4 text-slate-600" />
                </div>
                <div className="text-2xl font-black text-slate-900">{totalUsers}</div>
                <span className="text-[10px] text-slate-400 mt-1">Registros totais</span>
              </div>

              {/* Stat 2: Ativos */}
              <div className="bg-white p-4 rounded-3xl border border-slate-200/80 shadow-xs flex flex-col justify-between">
                <div className="flex items-center justify-between text-emerald-600 mb-2">
                  <span className="text-[11px] font-bold uppercase tracking-wider">Ativos</span>
                  <UserCheck className="w-4 h-4 text-emerald-600" />
                </div>
                <div className="text-2xl font-black text-emerald-700">{activeUsers}</div>
                <span className="text-[10px] text-emerald-600 font-medium mt-1">Acesso liberado</span>
              </div>

              {/* Stat 3: Bloqueados */}
              <div className="bg-white p-4 rounded-3xl border border-slate-200/80 shadow-xs flex flex-col justify-between">
                <div className="flex items-center justify-between text-rose-600 mb-2">
                  <span className="text-[11px] font-bold uppercase tracking-wider">Bloqueados</span>
                  <UserX className="w-4 h-4 text-rose-600" />
                </div>
                <div className="text-2xl font-black text-rose-700">{blockedUsers}</div>
                <span className="text-[10px] text-rose-600 font-medium mt-1">Acesso suspenso</span>
              </div>

              {/* Stat 4: Pendentes */}
              <div className="bg-white p-4 rounded-3xl border border-slate-200/80 shadow-xs flex flex-col justify-between">
                <div className="flex items-center justify-between text-amber-600 mb-2">
                  <span className="text-[11px] font-bold uppercase tracking-wider">Pendentes</span>
                  <Clock className="w-4 h-4 text-amber-600" />
                </div>
                <div className="text-2xl font-black text-amber-700">{pendingUsers}</div>
                <span className="text-[10px] text-amber-600 font-medium mt-1">Em verificação</span>
              </div>

              {/* Stat 5: Administradores */}
              <div className="bg-white p-4 rounded-3xl border border-slate-200/80 shadow-xs flex flex-col justify-between">
                <div className="flex items-center justify-between text-purple-600 mb-2">
                  <span className="text-[11px] font-bold uppercase tracking-wider">Admins</span>
                  <ShieldCheck className="w-4 h-4 text-purple-600" />
                </div>
                <div className="text-2xl font-black text-purple-800">{adminUsers}</div>
                <span className="text-[10px] text-purple-600 font-medium mt-1">Super & Admins</span>
              </div>

              {/* Stat 6: Novos (Últimos 7 dias) */}
              <div className="bg-white p-4 rounded-3xl border border-slate-200/80 shadow-xs flex flex-col justify-between">
                <div className="flex items-center justify-between text-[#db2777] mb-2">
                  <span className="text-[11px] font-bold uppercase tracking-wider">Novos</span>
                  <Sparkles className="w-4 h-4 text-[#db2777]" />
                </div>
                <div className="text-2xl font-black text-[#db2777]">{newUsersCount}</div>
                <span className="text-[10px] text-slate-400 mt-1">Últimos 7 dias</span>
              </div>
            </div>

            {/* Search and Filters Bar */}
            <div className="bg-white rounded-3xl p-4 border border-slate-200/80 shadow-xs space-y-3">
              <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3">
                {/* Search input */}
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="Pesquisar usuário por nome, e-mail ou telefone..."
                    className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-2xl text-xs font-medium text-slate-900 focus:outline-hidden focus:border-pink-500 focus:ring-2 focus:ring-pink-100 transition"
                  />
                </div>

                {/* Filter Pills */}
                <div className="flex items-center gap-1.5 overflow-x-auto pb-1 lg:pb-0">
                  <button
                    onClick={() => setStatusFilter('ALL')}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition whitespace-nowrap ${
                      statusFilter === 'ALL'
                        ? 'bg-[#701a75] text-white shadow-xs'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    Todos ({totalUsers})
                  </button>
                  <button
                    onClick={() => setStatusFilter('active')}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition whitespace-nowrap ${
                      statusFilter === 'active'
                        ? 'bg-emerald-600 text-white shadow-xs'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    Ativos ({activeUsers})
                  </button>
                  <button
                    onClick={() => setStatusFilter('blocked')}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition whitespace-nowrap ${
                      statusFilter === 'blocked'
                        ? 'bg-rose-600 text-white shadow-xs'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    Bloqueados ({blockedUsers})
                  </button>
                  <button
                    onClick={() => setStatusFilter('pending')}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition whitespace-nowrap ${
                      statusFilter === 'pending'
                        ? 'bg-amber-600 text-white shadow-xs'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    Pendentes ({pendingUsers})
                  </button>
                  <button
                    onClick={() => setStatusFilter('admin')}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition whitespace-nowrap ${
                      statusFilter === 'admin'
                        ? 'bg-purple-600 text-white shadow-xs'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    Admins ({adminUsers})
                  </button>
                  <button
                    onClick={() => setStatusFilter('user')}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition whitespace-nowrap ${
                      statusFilter === 'user'
                        ? 'bg-slate-700 text-white shadow-xs'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    Usuários ({totalUsers - adminUsers})
                  </button>
                </div>
              </div>
            </div>

            {/* Users Table / Cards */}
            <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xs overflow-hidden">
              {loading ? (
                <div className="p-12 text-center text-xs text-slate-400 flex flex-col items-center gap-2">
                  <RefreshCw className="w-5 h-5 animate-spin text-[#701a75]" />
                  <span>Carregando usuários do banco de dados...</span>
                </div>
              ) : filteredUsers.length === 0 ? (
                <div className="p-12 text-center text-xs text-slate-400">
                  Nenhum usuário encontrado com os filtros aplicados.
                </div>
              ) : (
                <>
                  {/* Desktop Table View */}
                  <div className="hidden lg:block overflow-x-auto">
                    <table className="w-full text-left text-xs text-slate-700">
                      <thead className="bg-slate-50 border-b border-slate-200/80 text-slate-400 font-bold uppercase text-[10px] tracking-wider">
                        <tr>
                          <th className="px-5 py-3.5">Nome</th>
                          <th className="px-4 py-3.5">E-mail</th>
                          <th className="px-4 py-3.5">Tipo</th>
                          <th className="px-4 py-3.5">Status</th>
                          <th className="px-4 py-3.5">Cadastro</th>
                          <th className="px-4 py-3.5">Último Acesso</th>
                          <th className="px-5 py-3.5 text-right">Ações</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 font-medium">
                        {filteredUsers.map((u) => (
                          <tr key={u.id} className="hover:bg-slate-50/70 transition">
                            {/* Nome */}
                            <td className="px-5 py-3.5 whitespace-nowrap">
                              <div className="flex items-center gap-2.5">
                                <div className="w-8 h-8 rounded-full bg-slate-100 text-slate-700 font-bold flex items-center justify-center text-xs shrink-0">
                                  {u.name ? u.name.charAt(0).toUpperCase() : 'U'}
                                </div>
                                <div>
                                  <div className="font-bold text-slate-900">{u.name}</div>
                                  <div className="text-[10px] text-slate-400 font-mono">
                                    {u.phone || u.phoneNumber || 'Sem telefone'}
                                  </div>
                                </div>
                              </div>
                            </td>

                            {/* E-mail */}
                            <td className="px-4 py-3.5 font-mono text-[11px] text-slate-600 whitespace-nowrap">
                              {u.email}
                            </td>

                            {/* Tipo */}
                            <td className="px-4 py-3.5 whitespace-nowrap">{getRoleBadge(u.role)}</td>

                            {/* Status */}
                            <td className="px-4 py-3.5 whitespace-nowrap">{getStatusBadge(u.status)}</td>

                            {/* Cadastro */}
                            <td className="px-4 py-3.5 whitespace-nowrap text-slate-500 font-mono text-[11px]">
                              {formatDate(u.createdAt)}
                            </td>

                            {/* Último Acesso */}
                            <td className="px-4 py-3.5 whitespace-nowrap text-slate-500 font-mono text-[11px]">
                              {formatDate(u.lastLoginAt)}
                            </td>

                            {/* Ações */}
                            <td className="px-5 py-3.5 whitespace-nowrap text-right">
                              <div className="flex items-center justify-end gap-1">
                                {/* Detalhes */}
                                <button
                                  onClick={() => setSelectedUserForDetails(u)}
                                  className="p-1.5 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-xl transition"
                                  title="Ver Detalhes do Usuário"
                                >
                                  <Eye className="w-3.5 h-3.5" />
                                </button>

                                {/* Editar */}
                                <button
                                  onClick={() => setSelectedUserForEdit(u)}
                                  className="p-1.5 text-blue-600 hover:text-blue-800 hover:bg-blue-50 rounded-xl transition"
                                  title="Editar Dados do Usuário"
                                >
                                  <Edit className="w-3.5 h-3.5" />
                                </button>

                                {/* Permissões */}
                                <button
                                  onClick={() => setSelectedUserForPermissions(u)}
                                  className="p-1.5 text-purple-600 hover:text-purple-800 hover:bg-purple-50 rounded-xl transition"
                                  title="Gerenciar Permissões"
                                >
                                  <Key className="w-3.5 h-3.5" />
                                </button>

                                {/* Bloquear / Desbloquear */}
                                <button
                                  onClick={() => setSelectedUserForBlock(u)}
                                  className={`p-1.5 rounded-xl transition ${
                                    u.status === 'blocked'
                                      ? 'text-emerald-600 hover:text-emerald-800 hover:bg-emerald-50'
                                      : 'text-amber-600 hover:text-amber-800 hover:bg-amber-50'
                                  }`}
                                  title={u.status === 'blocked' ? 'Desbloquear Usuário' : 'Bloquear Usuário'}
                                >
                                  {u.status === 'blocked' ? (
                                    <Unlock className="w-3.5 h-3.5" />
                                  ) : (
                                    <Lock className="w-3.5 h-3.5" />
                                  )}
                                </button>

                                {/* Excluir */}
                                {u.role !== 'superadmin' && (
                                  <button
                                    onClick={() => setSelectedUserForDelete(u)}
                                    className="p-1.5 text-rose-600 hover:text-rose-800 hover:bg-rose-50 rounded-xl transition"
                                    title="Excluir Usuário"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                )}
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  {/* Mobile & Tablet Cards View */}
                  <div className="lg:hidden divide-y divide-slate-100">
                    {filteredUsers.map((u) => (
                      <div key={u.id} className="p-4 space-y-3">
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex items-center gap-2.5">
                            <div className="w-9 h-9 rounded-full bg-slate-100 text-slate-700 font-bold flex items-center justify-center text-xs shrink-0">
                              {u.name ? u.name.charAt(0).toUpperCase() : 'U'}
                            </div>
                            <div>
                              <h4 className="font-bold text-xs sm:text-sm text-slate-900">{u.name}</h4>
                              <p className="text-[11px] text-slate-500 font-mono truncate max-w-[200px]">{u.email}</p>
                            </div>
                          </div>
                          {getStatusBadge(u.status)}
                        </div>

                        <div className="flex items-center justify-between text-[11px] text-slate-500 bg-slate-50 p-2.5 rounded-2xl">
                          <div className="flex items-center gap-1.5">
                            <span className="font-semibold text-slate-400">Tipo:</span>
                            {getRoleBadge(u.role)}
                          </div>
                          <div>
                            <span className="font-semibold text-slate-400">Último:</span>{' '}
                            <span className="font-mono text-slate-700">{formatDate(u.lastLoginAt)}</span>
                          </div>
                        </div>

                        {/* Mobile Actions Grid */}
                        <div className="flex items-center justify-end gap-1.5 pt-1">
                          <button
                            onClick={() => setSelectedUserForDetails(u)}
                            className="px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-[11px] font-bold flex items-center gap-1 transition"
                          >
                            <Eye className="w-3 h-3" /> Detalhes
                          </button>
                          <button
                            onClick={() => setSelectedUserForEdit(u)}
                            className="px-2.5 py-1.5 bg-blue-50 hover:bg-blue-100 text-blue-700 rounded-xl text-[11px] font-bold flex items-center gap-1 transition"
                          >
                            <Edit className="w-3 h-3" /> Editar
                          </button>
                          <button
                            onClick={() => setSelectedUserForPermissions(u)}
                            className="px-2.5 py-1.5 bg-purple-50 hover:bg-purple-100 text-purple-700 rounded-xl text-[11px] font-bold flex items-center gap-1 transition"
                          >
                            <Key className="w-3 h-3" /> Permissões
                          </button>
                          <button
                            onClick={() => setSelectedUserForBlock(u)}
                            className={`px-2.5 py-1.5 rounded-xl text-[11px] font-bold flex items-center gap-1 transition ${
                              u.status === 'blocked'
                                ? 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                                : 'bg-amber-50 text-amber-700 hover:bg-amber-100'
                            }`}
                          >
                            {u.status === 'blocked' ? <Unlock className="w-3 h-3" /> : <Lock className="w-3 h-3" />}
                            {u.status === 'blocked' ? 'Liberar' : 'Bloquear'}
                          </button>
                          {u.role !== 'superadmin' && (
                            <button
                              onClick={() => setSelectedUserForDelete(u)}
                              className="p-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 rounded-xl text-[11px] font-bold transition"
                              title="Excluir"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Modals */}
      <UserDetailsModal
        user={selectedUserForDetails}
        onClose={() => setSelectedUserForDetails(null)}
        onEdit={(u) => setSelectedUserForEdit(u)}
        onManagePermissions={(u) => setSelectedUserForPermissions(u)}
      />

      <UserEditModal
        user={selectedUserForEdit}
        currentUser={currentUser}
        onClose={() => setSelectedUserForEdit(null)}
        onSuccess={() => {}}
      />

      <UserCreateModal
        currentUser={currentUser}
        onClose={() => setShowCreateModal(false)}
        onSuccess={() => {}}
      />

      <UserPermissionsModal
        user={selectedUserForPermissions}
        currentUser={currentUser}
        onClose={() => setSelectedUserForPermissions(null)}
        onSuccess={() => {}}
      />

      <UserBlockModal
        user={selectedUserForBlock}
        currentUser={currentUser}
        onClose={() => setSelectedUserForBlock(null)}
        onSuccess={() => {}}
      />

      <UserDeleteModal
        user={selectedUserForDelete}
        currentUser={currentUser}
        onClose={() => setSelectedUserForDelete(null)}
        onSuccess={() => {}}
      />
    </div>
  );
}
