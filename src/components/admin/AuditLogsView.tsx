import React, { useState, useEffect } from 'react';
import {
  Clock,
  Search,
  Filter,
  Shield,
  User,
  ShieldAlert,
  Key,
  CheckCircle2,
  Trash2,
  AlertTriangle,
  RefreshCw,
  FileSpreadsheet,
  Calendar,
  Eye
} from 'lucide-react';
import { AuditLog } from '../../types';
import { subscribeAuditLogs } from '../../lib/auditLogger';

export function AuditLogsView() {
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [actionFilter, setActionFilter] = useState<string>('ALL');
  const [selectedLog, setSelectedLog] = useState<AuditLog | null>(null);

  useEffect(() => {
    const unsub = subscribeAuditLogs((fetchedLogs) => {
      setLogs(fetchedLogs);
      setLoading(false);
    }, 150);

    return () => unsub();
  }, []);

  const formatDate = (isoStr: string) => {
    try {
      const d = new Date(isoStr);
      return d.toLocaleDateString('pt-BR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      });
    } catch {
      return isoStr;
    }
  };

  const getActionBadge = (action: AuditLog['action']) => {
    switch (action) {
      case 'LOGIN':
        return (
          <span className="inline-flex items-center gap-1 bg-emerald-50 text-emerald-700 text-[11px] font-bold px-2 py-0.5 rounded-full border border-emerald-200">
            <CheckCircle2 className="w-3 h-3" /> LOGIN
          </span>
        );
      case 'LOGOUT':
        return (
          <span className="inline-flex items-center gap-1 bg-slate-100 text-slate-700 text-[11px] font-medium px-2 py-0.5 rounded-full border border-slate-200">
            LOGOUT
          </span>
        );
      case 'CREATE_USER':
        return (
          <span className="inline-flex items-center gap-1 bg-blue-50 text-blue-700 text-[11px] font-bold px-2 py-0.5 rounded-full border border-blue-200">
            <User className="w-3 h-3" /> CRIAÇÃO
          </span>
        );
      case 'UPDATE_USER':
        return (
          <span className="inline-flex items-center gap-1 bg-indigo-50 text-indigo-700 text-[11px] font-bold px-2 py-0.5 rounded-full border border-indigo-200">
            ALTERAÇÃO
          </span>
        );
      case 'BLOCK_USER':
        return (
          <span className="inline-flex items-center gap-1 bg-rose-50 text-rose-700 text-[11px] font-bold px-2 py-0.5 rounded-full border border-rose-200">
            <ShieldAlert className="w-3 h-3 text-rose-600" /> BLOQUEIO
          </span>
        );
      case 'UNBLOCK_USER':
        return (
          <span className="inline-flex items-center gap-1 bg-teal-50 text-teal-700 text-[11px] font-bold px-2 py-0.5 rounded-full border border-teal-200">
            DESBLOQUEIO
          </span>
        );
      case 'DELETE_USER':
        return (
          <span className="inline-flex items-center gap-1 bg-red-100 text-red-800 text-[11px] font-bold px-2 py-0.5 rounded-full border border-red-300">
            <Trash2 className="w-3 h-3" /> EXCLUSÃO
          </span>
        );
      case 'UPDATE_PERMISSIONS':
        return (
          <span className="inline-flex items-center gap-1 bg-purple-50 text-purple-700 text-[11px] font-bold px-2 py-0.5 rounded-full border border-purple-200">
            <Key className="w-3 h-3" /> PERMISSÕES
          </span>
        );
      case 'UPDATE_ROLE':
        return (
          <span className="inline-flex items-center gap-1 bg-amber-50 text-amber-700 text-[11px] font-bold px-2 py-0.5 rounded-full border border-amber-200">
            <Shield className="w-3 h-3" /> CARGO
          </span>
        );
      case 'SOS_TRIGGERED':
        return (
          <span className="inline-flex items-center gap-1 bg-rose-100 text-rose-900 text-[11px] font-black px-2 py-0.5 rounded-full border border-rose-300 animate-pulse">
            <AlertTriangle className="w-3 h-3 text-rose-600" /> PÂNICO SOS
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 bg-slate-100 text-slate-700 text-[11px] font-medium px-2 py-0.5 rounded-full">
            {action}
          </span>
        );
    }
  };

  const filteredLogs = logs.filter((log) => {
    if (actionFilter !== 'ALL' && log.action !== actionFilter) return false;
    if (!searchTerm.trim()) return true;
    const term = searchTerm.toLowerCase();
    return (
      log.actorName?.toLowerCase().includes(term) ||
      log.actorEmail?.toLowerCase().includes(term) ||
      log.targetUserName?.toLowerCase().includes(term) ||
      log.details?.toLowerCase().includes(term)
    );
  });

  const exportLogsCsv = () => {
    if (filteredLogs.length === 0) return;
    const headers = ['Data e Hora', 'Ação', 'Responsável', 'E-mail Responsável', 'Usuário Afetado', 'Detalhes'];
    const rows = filteredLogs.map((l) => [
      `"${formatDate(l.timestamp)}"`,
      `"${l.action}"`,
      `"${l.actorName}"`,
      `"${l.actorEmail}"`,
      `"${l.targetUserName || '-'}"`,
      `"${l.details.replace(/"/g, '""')}"`,
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,\uFEFF' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `audit_logs_sosmulher_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-4">
      {/* Top Header Controls */}
      <div className="bg-white rounded-3xl p-4 sm:p-5 border border-slate-200/80 shadow-xs flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-purple-50 text-[#701a75] border border-purple-100 flex items-center justify-center font-bold">
            <Clock className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-sm sm:text-base font-bold text-slate-900">Registro de Auditoria & Atividades</h2>
            <p className="text-xs text-slate-500">Histórico de ações administrativas e eventos de segurança em tempo real</p>
          </div>
        </div>

        <div className="flex items-center gap-2 self-end sm:self-auto">
          <button
            onClick={exportLogsCsv}
            disabled={filteredLogs.length === 0}
            className="px-3.5 py-2 rounded-2xl text-xs font-bold bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center gap-1.5 transition disabled:opacity-50"
            title="Exportar registros em CSV"
          >
            <FileSpreadsheet className="w-4 h-4 text-slate-600" />
            <span>Exportar CSV</span>
          </button>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="bg-white rounded-3xl p-4 border border-slate-200/80 shadow-xs space-y-3">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Pesquisar por responsável, usuário afetado ou detalhes..."
              className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-2xl text-xs font-medium text-slate-900 focus:outline-hidden focus:border-pink-500 focus:ring-2 focus:ring-pink-100 transition"
            />
          </div>

          <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0">
            <select
              value={actionFilter}
              onChange={(e) => setActionFilter(e.target.value)}
              className="px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-2xl text-xs font-bold text-slate-700 focus:outline-hidden focus:border-pink-500 transition"
            >
              <option value="ALL">Todas as Ações</option>
              <option value="LOGIN">Logins</option>
              <option value="CREATE_USER">Criação de Usuário</option>
              <option value="UPDATE_USER">Alteração de Usuário</option>
              <option value="BLOCK_USER">Bloqueios</option>
              <option value="UNBLOCK_USER">Desbloqueios</option>
              <option value="DELETE_USER">Exclusões</option>
              <option value="UPDATE_PERMISSIONS">Alteração de Permissões</option>
              <option value="UPDATE_ROLE">Alteração de Cargo</option>
              <option value="SOS_TRIGGERED">Acionamentos SOS</option>
            </select>
          </div>
        </div>
      </div>

      {/* Logs Table / Cards */}
      <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xs overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-xs text-slate-400 flex flex-col items-center gap-2">
            <RefreshCw className="w-5 h-5 animate-spin text-[#701a75]" />
            <span>Carregando logs de auditoria...</span>
          </div>
        ) : filteredLogs.length === 0 ? (
          <div className="p-12 text-center text-xs text-slate-400">
            Nenhum registro de atividade encontrado com os filtros selecionados.
          </div>
        ) : (
          <>
            {/* Desktop Table */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left text-xs text-slate-700">
                <thead className="bg-slate-50 border-b border-slate-200/80 text-slate-400 font-bold uppercase text-[10px] tracking-wider">
                  <tr>
                    <th className="px-5 py-3.5">Data / Hora</th>
                    <th className="px-4 py-3.5">Ação</th>
                    <th className="px-4 py-3.5">Responsável</th>
                    <th className="px-4 py-3.5">Afetado</th>
                    <th className="px-5 py-3.5">Detalhes da Ação</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-medium">
                  {filteredLogs.map((log) => (
                    <tr key={log.id} className="hover:bg-slate-50/70 transition">
                      <td className="px-5 py-3 text-slate-500 whitespace-nowrap font-mono text-[11px]">
                        {formatDate(log.timestamp)}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">{getActionBadge(log.action)}</td>
                      <td className="px-4 py-3">
                        <div className="font-bold text-slate-900">{log.actorName}</div>
                        <div className="text-[10px] text-slate-400 font-mono truncate max-w-[140px]">{log.actorEmail}</div>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        {log.targetUserName ? (
                          <span className="font-bold text-slate-800">{log.targetUserName}</span>
                        ) : (
                          <span className="text-slate-400 italic">-</span>
                        )}
                      </td>
                      <td className="px-5 py-3 text-slate-700 max-w-xs truncate" title={log.details}>
                        {log.details}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile Cards */}
            <div className="md:hidden divide-y divide-slate-100">
              {filteredLogs.map((log) => (
                <div key={log.id} className="p-4 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    {getActionBadge(log.action)}
                    <span className="text-[10px] text-slate-400 font-mono">{formatDate(log.timestamp)}</span>
                  </div>
                  <p className="text-xs font-semibold text-slate-900 leading-snug">{log.details}</p>
                  <div className="flex items-center justify-between text-[11px] text-slate-500 pt-1 border-t border-slate-50">
                    <span>
                      Por: <strong>{log.actorName}</strong>
                    </span>
                    {log.targetUserName && (
                      <span>
                        Para: <strong>{log.targetUserName}</strong>
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
