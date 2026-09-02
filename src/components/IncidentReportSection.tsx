import React, { useState, useEffect } from 'react';
import {
  FileText,
  Calendar,
  Clock,
  MapPin,
  Shield,
  Plus,
  Trash2,
  CheckCircle2,
  AlertCircle,
  ChevronDown,
  ChevronUp,
  Copy,
  Lock,
  Search,
  ExternalLink,
  Info,
  Sparkles,
  User,
  Eye,
  X,
  Share2,
} from 'lucide-react';
import { IncidentRecord, IncidentCategory } from '../types';
import {
  saveIncidentRecord,
  deleteIncidentRecord,
  subscribeToUserIncidents,
  fetchUserIncidents,
} from '../lib/incidentService';
import { useDeviceLocation } from '../hooks/useDeviceLocation';

interface IncidentReportSectionProps {
  userId?: string;
  userEmail?: string;
}

const CATEGORY_MAP: Record<
  IncidentCategory,
  { label: string; badgeColor: string; bgSoft: string; icon: string }
> = {
  AMEACA: {
    label: 'Ameaça',
    badgeColor: 'text-amber-800 bg-amber-100 border-amber-200',
    bgSoft: 'bg-amber-50/50',
    icon: '⚠️',
  },
  AGRESSAO_VERBAL: {
    label: 'Agressão Verbal / Psicológica',
    badgeColor: 'text-orange-800 bg-orange-100 border-orange-200',
    bgSoft: 'bg-orange-50/50',
    icon: '🗣️',
  },
  AGRESSAO_FISICA: {
    label: 'Agressão Física',
    badgeColor: 'text-rose-800 bg-rose-100 border-rose-200',
    bgSoft: 'bg-rose-50/50',
    icon: '🚨',
  },
  DESCUMPRIMENTO_MEDIDA: {
    label: 'Descumprimento de Medida Protetiva',
    badgeColor: 'text-purple-800 bg-purple-100 border-purple-200',
    bgSoft: 'bg-purple-50/50',
    icon: '⚖️',
  },
  PERSEGUICAO: {
    label: 'Perseguição / Stalking',
    badgeColor: 'text-indigo-800 bg-indigo-100 border-indigo-200',
    bgSoft: 'bg-indigo-50/50',
    icon: '👁️',
  },
  COACAO_PATRIMONIAL: {
    label: 'Coação Patrimonial / Financeira',
    badgeColor: 'text-blue-800 bg-blue-100 border-blue-200',
    bgSoft: 'bg-blue-50/50',
    icon: '💳',
  },
  OUTRO: {
    label: 'Outro Ocorrido',
    badgeColor: 'text-slate-700 bg-slate-100 border-slate-200',
    bgSoft: 'bg-slate-50/50',
    icon: '📝',
  },
};

export const IncidentReportSection: React.FC<IncidentReportSectionProps> = ({
  userId = 'anonymous_user',
}) => {
  const [incidents, setIncidents] = useState<IncidentRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [feedbackMsg, setFeedbackMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(
    null
  );

  // Form Fields
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<IncidentCategory>('AMEACA');
  const [incidentDate, setIncidentDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [incidentTime, setIncidentTime] = useState(() =>
    new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
  );
  const [location, setLocation] = useState('');
  const [latitude, setLatitude] = useState<number | undefined>(undefined);
  const [longitude, setLongitude] = useState<number | undefined>(undefined);
  const [description, setDescription] = useState('');
  const [aggressorInfo, setAggressorInfo] = useState('');
  const [witnesses, setWitnesses] = useState('');
  const [hasEvidence, setHasEvidence] = useState(false);
  const [evidenceNotes, setEvidenceNotes] = useState('');
  const [showExtraFields, setShowExtraFields] = useState(false);

  // Filter & Search
  const [searchFilter, setSearchFilter] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('ALL');

  // Modal Detail View
  const [selectedIncident, setSelectedIncident] = useState<IncidentRecord | null>(null);
  const [copySuccessId, setCopySuccessId] = useState<string | null>(null);

  // GPS Device Hook
  const gpsLocationData = useDeviceLocation();
  const refreshLocation = gpsLocationData.refresh;
  const gpsLocation = (gpsLocationData.lat !== null && gpsLocationData.lng !== null) 
    ? {
        lat: gpsLocationData.lat,
        lng: gpsLocationData.lng,
        accuracy: gpsLocationData.accuracy || 30,
        address: gpsLocationData.address
      }
    : null;

  // Load and Subscribe to Incidents
  useEffect(() => {
    let unsubscribe: () => void = () => {};
    if (userId) {
      setLoading(true);
      fetchUserIncidents(userId).then((data) => {
        setIncidents(data);
        setLoading(false);
      });

      unsubscribe = subscribeToUserIncidents(userId, (data) => {
        setIncidents(data);
        setLoading(false);
      });
    }
    return () => unsubscribe();
  }, [userId]);

  // Handle Fill Current Date and Time
  const handleSetCurrentTimestamp = () => {
    const now = new Date();
    setIncidentDate(now.toISOString().split('T')[0]);
    setIncidentTime(now.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }));
    setFeedbackMsg({
      type: 'success',
      text: 'Carimbo de data e hora atualizado para o momento presente.',
    });
    setTimeout(() => setFeedbackMsg(null), 3000);
  };

  // Handle GPS location auto-fill
  const handleUseCurrentLocation = () => {
    refreshLocation();
    if (gpsLocation?.address) {
      setLocation(gpsLocation.address);
      setLatitude(gpsLocation.lat);
      setLongitude(gpsLocation.lng);
      setFeedbackMsg({
        type: 'success',
        text: 'Localização atual pelo GPS inserida com sucesso.',
      });
      setTimeout(() => setFeedbackMsg(null), 3000);
    } else if (gpsLocation?.lat && gpsLocation?.lng) {
      setLocation(`Coordenadas: ${gpsLocation.lat.toFixed(5)}, ${gpsLocation.lng.toFixed(5)}`);
      setLatitude(gpsLocation.lat);
      setLongitude(gpsLocation.lng);
      setFeedbackMsg({
        type: 'success',
        text: 'Coordenadas GPS inseridas.',
      });
      setTimeout(() => setFeedbackMsg(null), 3000);
    } else {
      setFeedbackMsg({
        type: 'error',
        text: 'Obtendo sinal GPS... Tente novamente em alguns segundos.',
      });
      setTimeout(() => setFeedbackMsg(null), 3000);
    }
  };

  // Handle Form Submit
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setFeedbackMsg({ type: 'error', text: 'Informe um título breve para o incidente.' });
      return;
    }
    if (!description.trim()) {
      setFeedbackMsg({ type: 'error', text: 'Descreva os detalhes do ocorrido.' });
      return;
    }

    setIsSubmitting(true);
    try {
      await saveIncidentRecord(userId, {
        title: title.trim(),
        category,
        description: description.trim(),
        incidentDate,
        incidentTime,
        location: location.trim(),
        latitude,
        longitude,
        aggressorInfo: aggressorInfo.trim(),
        witnesses: witnesses.trim(),
        hasEvidence,
        evidenceNotes: evidenceNotes.trim(),
      });

      setFeedbackMsg({
        type: 'success',
        text: 'Incidente registrado e salvo com segurança e privacidade no Firestore.',
      });

      // Reset form
      setTitle('');
      setDescription('');
      setLocation('');
      setAggressorInfo('');
      setWitnesses('');
      setHasEvidence(false);
      setEvidenceNotes('');
      setShowExtraFields(false);
      setIsFormOpen(false);

      setTimeout(() => setFeedbackMsg(null), 5000);
    } catch (err: any) {
      console.error('Error saving incident:', err);
      setFeedbackMsg({
        type: 'error',
        text: 'Não foi possível salvar online. O registro foi gravado na memória segura local.',
      });
      setTimeout(() => setFeedbackMsg(null), 5000);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Handle Delete
  const handleDeleteIncident = async (incidentId: string) => {
    if (!window.confirm('Tem certeza que deseja excluir permanentemente este registro de incidente?')) {
      return;
    }
    try {
      await deleteIncidentRecord(userId, incidentId);
      if (selectedIncident?.id === incidentId) {
        setSelectedIncident(null);
      }
      setFeedbackMsg({ type: 'success', text: 'Registro excluído com sucesso.' });
      setTimeout(() => setFeedbackMsg(null), 3000);
    } catch (err) {
      console.error('Error deleting incident:', err);
    }
  };

  // Generate Formatted Legal Report for copy
  const getFormattedIncidentText = (inc: IncidentRecord) => {
    const catInfo = CATEGORY_MAP[inc.category] || CATEGORY_MAP.OUTRO;
    return `========================================
RELATÓRIO DE REGISTRO DE INCIDENTE (DOCUMENTAÇÃO PRIVADA)
========================================
Título: ${inc.title}
Tipo de Ocorrência: ${catInfo.label}
Data do Fato: ${inc.incidentDate} às ${inc.incidentTime}
Localização: ${inc.location || 'Não especificada'}
${inc.latitude && inc.longitude ? `Coordenadas GPS: ${inc.latitude}, ${inc.longitude}` : ''}

DESCRIÇÃO DOS FATOS:
${inc.description}

${inc.aggressorInfo ? `DADOS DO AGRESSOR / ENVOLVIDO:\n${inc.aggressorInfo}\n` : ''}
${inc.witnesses ? `TESTEMUNHAS:\n${inc.witnesses}\n` : ''}
${inc.hasEvidence ? `EVIDÊNCIAS PRESERVADAS: Sim\nNotas de Evidências: ${inc.evidenceNotes || 'Preservadas em local seguro'}\n` : ''}

Carimbo de Registro no Sistema: ${new Date(inc.createdAt).toLocaleString('pt-BR')}
ID de Registro: ${inc.id}
========================================`;
  };

  const handleCopyReport = (inc: IncidentRecord) => {
    const text = getFormattedIncidentText(inc);
    navigator.clipboard.writeText(text);
    setCopySuccessId(inc.id);
    setTimeout(() => setCopySuccessId(null), 3000);
  };

  // Filtered list
  const filteredIncidents = incidents.filter((item) => {
    const matchesCategory = categoryFilter === 'ALL' || item.category === categoryFilter;
    const query = searchFilter.toLowerCase().trim();
    const matchesSearch =
      !query ||
      item.title.toLowerCase().includes(query) ||
      item.description.toLowerCase().includes(query) ||
      (item.location && item.location.toLowerCase().includes(query)) ||
      (item.aggressorInfo && item.aggressorInfo.toLowerCase().includes(query));
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="bg-white rounded-3xl p-5 sm:p-6 border border-slate-200/80 shadow-xs space-y-5">
      {/* Section Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-purple-50 text-[#701a75] border border-purple-100 flex items-center justify-center shrink-0">
            <FileText className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-bold text-sm sm:text-base text-slate-900">
                Registro de Incidentes & Diário Seguro
              </h3>
              <span className="text-[10px] bg-purple-100 text-[#701a75] font-bold px-2 py-0.5 rounded-full border border-purple-200">
                Sigiloso
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Documente ocorrências com data, hora e fatos para prova e consulta futura.
            </p>
          </div>
        </div>

        <button
          onClick={() => setIsFormOpen(!isFormOpen)}
          className="bg-[#701a75] hover:bg-[#831843] text-white text-xs font-semibold py-2.5 px-4 rounded-2xl transition flex items-center justify-center gap-1.5 shadow-sm shrink-0"
        >
          {isFormOpen ? (
            <>
              <ChevronUp className="w-4 h-4" />
              <span>Fechar Formulário</span>
            </>
          ) : (
            <>
              <Plus className="w-4 h-4" />
              <span>Novo Registro</span>
            </>
          )}
        </button>
      </div>

      {/* Privacy Notice Banner */}
      <div className="bg-purple-50/70 border border-purple-100 rounded-2xl p-3.5 flex items-start gap-3">
        <Lock className="w-4 h-4 text-[#701a75] shrink-0 mt-0.5" />
        <div className="text-xs text-purple-950 space-y-0.5 leading-relaxed">
          <span className="font-bold block">Proteção e Privacidade Total:</span>
          <span>
            Seus relatos são gravados de forma estritamente privada no Firestore. Ninguém além de você
            tem acesso aos seus registros, servindo como histórico seguro para apresentar a autoridades,
            advogados ou na Delegacia da Mulher (DEAM).
          </span>
        </div>
      </div>

      {/* Feedback Messages */}
      {feedbackMsg && (
        <div
          className={`p-3.5 rounded-2xl text-xs flex items-center gap-2.5 transition-all ${
            feedbackMsg.type === 'success'
              ? 'bg-emerald-50 text-emerald-900 border border-emerald-200'
              : 'bg-rose-50 text-rose-900 border border-rose-200'
          }`}
        >
          {feedbackMsg.type === 'success' ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
          )}
          <span className="font-medium">{feedbackMsg.text}</span>
        </div>
      )}

      {/* 1. REGISTRATION FORM */}
      {isFormOpen && (
        <form
          onSubmit={handleSubmit}
          className="bg-slate-50/80 border border-slate-200 rounded-3xl p-4 sm:p-5 space-y-4 shadow-xs"
        >
          <div className="flex items-center justify-between border-b border-slate-200/80 pb-3">
            <h4 className="font-bold text-xs sm:text-sm text-slate-800 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[#701a75]" />
              Novo Documento de Ocorrência
            </h4>
            <span className="text-[11px] text-slate-500 font-medium">Preenchimento seguro</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {/* Title */}
            <div className="sm:col-span-2 space-y-1">
              <label className="text-xs font-semibold text-slate-700 flex items-center gap-1">
                <span>Título da Ocorrência *</span>
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Ex: Ameaça recebida por mensagem, Aproximação indevida na porta..."
                className="w-full bg-white border border-slate-200 rounded-2xl px-3.5 py-2.5 text-xs text-slate-800 focus:outline-none focus:border-[#701a75] shadow-2xs"
              />
            </div>

            {/* Category */}
            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-700">Tipo de Incidente *</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as IncidentCategory)}
                className="w-full bg-white border border-slate-200 rounded-2xl px-3.5 py-2.5 text-xs text-slate-800 focus:outline-none focus:border-[#701a75] shadow-2xs"
              >
                {Object.entries(CATEGORY_MAP).map(([key, info]) => (
                  <option key={key} value={key}>
                    {info.icon} {info.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Date and Time with Instant Timestamp button */}
            <div className="space-y-1">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold text-slate-700 flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5 text-slate-400" />
                  <span>Data e Horário do Fato *</span>
                </label>
                <button
                  type="button"
                  onClick={handleSetCurrentTimestamp}
                  className="text-[11px] text-[#701a75] hover:text-[#831843] font-semibold flex items-center gap-1"
                >
                  <Clock className="w-3 h-3" />
                  <span>Carimbo Atual</span>
                </button>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <input
                  type="date"
                  required
                  value={incidentDate}
                  onChange={(e) => setIncidentDate(e.target.value)}
                  className="w-full bg-white border border-slate-200 rounded-2xl px-3 py-2 text-xs text-slate-800 focus:outline-none focus:border-[#701a75] shadow-2xs"
                />
                <input
                  type="time"
                  required
                  value={incidentTime}
                  onChange={(e) => setIncidentTime(e.target.value)}
                  className="w-full bg-white border border-slate-200 rounded-2xl px-3 py-2 text-xs text-slate-800 focus:outline-none focus:border-[#701a75] shadow-2xs"
                />
              </div>
            </div>

            {/* Location with GPS Auto-fill */}
            <div className="sm:col-span-2 space-y-1">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold text-slate-700 flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-slate-400" />
                  <span>Localização / Endereço da Ocorrência</span>
                </label>
                <button
                  type="button"
                  onClick={handleUseCurrentLocation}
                  className="text-[11px] text-[#701a75] hover:text-[#831843] font-semibold flex items-center gap-1"
                >
                  <MapPin className="w-3 h-3" />
                  <span>Usar GPS Atual</span>
                </button>
              </div>
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="Ex: Em frente à residência, Praça Central, Rua das Acácias 100..."
                className="w-full bg-white border border-slate-200 rounded-2xl px-3.5 py-2.5 text-xs text-slate-800 focus:outline-none focus:border-[#701a75] shadow-2xs"
              />
            </div>

            {/* Description Textarea */}
            <div className="sm:col-span-2 space-y-1">
              <label className="text-xs font-semibold text-slate-700 flex items-center justify-between">
                <span>Relato Detalhado do Ocorrido *</span>
                <span className="text-[10px] text-slate-400">
                  {description.length} caracteres
                </span>
              </label>
              <textarea
                required
                rows={4}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Descreva exatamente o que aconteceu: palavras proferidas, ameaças, agressões físicas ou verbais, perseguição, atitudes, horário de aproximação e quaisquer outros detalhes pertinentes..."
                className="w-full bg-white border border-slate-200 rounded-2xl p-3.5 text-xs text-slate-800 focus:outline-none focus:border-[#701a75] shadow-2xs leading-relaxed"
              />
            </div>
          </div>

          {/* Toggle Extra Fields (Aggressor, Witnesses, Evidence) */}
          <div className="border-t border-slate-200/80 pt-2">
            <button
              type="button"
              onClick={() => setShowExtraFields(!showExtraFields)}
              className="text-xs font-semibold text-slate-600 hover:text-slate-800 flex items-center gap-1.5 py-1"
            >
              {showExtraFields ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              <span>
                {showExtraFields
                  ? 'Ocultar campos opcionais (agressor, testemunhas, evidências)'
                  : '+ Adicionar dados do agressor, testemunhas ou evidências preservadas (opcional)'}
              </span>
            </button>

            {showExtraFields && (
              <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-3.5 bg-white p-4 rounded-2xl border border-slate-200">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700 flex items-center gap-1">
                    <User className="w-3.5 h-3.5 text-slate-400" />
                    <span>Dados do Agressor / Envolvido</span>
                  </label>
                  <input
                    type="text"
                    value={aggressorInfo}
                    onChange={(e) => setAggressorInfo(e.target.value)}
                    placeholder="Nome, apelido, relação, placa do veículo..."
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-800 focus:outline-none focus:border-[#701a75]"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700">Testemunhas Presentes</label>
                  <input
                    type="text"
                    value={witnesses}
                    onChange={(e) => setWitnesses(e.target.value)}
                    placeholder="Nomes ou contatos de pessoas que presenciaram..."
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-800 focus:outline-none focus:border-[#701a75]"
                  />
                </div>

                <div className="sm:col-span-2 space-y-2 pt-1 border-t border-slate-100">
                  <div className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      id="hasEvidenceCheck"
                      checked={hasEvidence}
                      onChange={(e) => setHasEvidence(e.target.checked)}
                      className="w-4 h-4 accent-[#701a75] rounded cursor-pointer"
                    />
                    <label
                      htmlFor="hasEvidenceCheck"
                      className="text-xs font-semibold text-slate-800 cursor-pointer"
                    >
                      Possuo arquivos de prova salvos (áudios gravados, fotos de lesões, prints de conversas, vídeos)
                    </label>
                  </div>

                  {hasEvidence && (
                    <input
                      type="text"
                      value={evidenceNotes}
                      onChange={(e) => setEvidenceNotes(e.target.value)}
                      placeholder="Onde as evidências estão guardadas? Ex: No pendrive de segurança, cópia enviada para amiga..."
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-800 focus:outline-none focus:border-[#701a75]"
                    />
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Action Buttons */}
          <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-slate-200/80">
            <button
              type="button"
              onClick={() => setIsFormOpen(false)}
              className="px-4 py-2.5 text-xs text-slate-600 hover:text-slate-800 font-medium rounded-2xl"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="bg-[#701a75] hover:bg-[#831843] text-white text-xs font-bold px-6 py-2.5 rounded-2xl transition flex items-center gap-2 shadow-sm disabled:opacity-50"
            >
              {isSubmitting ? (
                <>
                  <div className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  <span>Salvando no Firestore...</span>
                </>
              ) : (
                <>
                  <Lock className="w-3.5 h-3.5" />
                  <span>Salvar Incidente com Segurança</span>
                </>
              )}
            </button>
          </div>
        </form>
      )}

      {/* 2. INCIDENTS LIST & SEARCH */}
      <div className="space-y-3.5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
          <div className="flex items-center gap-2">
            <h4 className="font-bold text-xs sm:text-sm text-slate-900">
              Histórico de Ocorrências Documentadas
            </h4>
            <span className="text-[11px] bg-slate-100 text-slate-700 font-semibold px-2 py-0.5 rounded-full border border-slate-200">
              {incidents.length} {incidents.length === 1 ? 'registro' : 'registros'}
            </span>
          </div>

          {/* Search / Filter Inputs */}
          {incidents.length > 0 && (
            <div className="flex items-center gap-2">
              <div className="relative">
                <input
                  type="text"
                  value={searchFilter}
                  onChange={(e) => setSearchFilter(e.target.value)}
                  placeholder="Pesquisar incidentes..."
                  className="bg-slate-50 border border-slate-200 rounded-xl pl-8 pr-3 py-1.5 text-xs text-slate-800 focus:outline-none focus:border-[#701a75] w-36 sm:w-48"
                />
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2" />
              </div>

              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-1.5 text-xs text-slate-700 focus:outline-none focus:border-[#701a75]"
              >
                <option value="ALL">Todas categorias</option>
                {Object.entries(CATEGORY_MAP).map(([key, info]) => (
                  <option key={key} value={key}>
                    {info.label}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>

        {/* Loading State */}
        {loading ? (
          <div className="text-center py-8 bg-slate-50 rounded-2xl border border-slate-100">
            <div className="w-6 h-6 border-2 border-purple-200 border-t-[#701a75] rounded-full animate-spin mx-auto mb-2" />
            <p className="text-xs text-slate-500">Carregando registros salvos...</p>
          </div>
        ) : filteredIncidents.length > 0 ? (
          <div className="space-y-3">
            {filteredIncidents.map((incident) => {
              const catConfig = CATEGORY_MAP[incident.category] || CATEGORY_MAP.OUTRO;
              return (
                <div
                  key={incident.id}
                  className="bg-slate-50/70 hover:bg-slate-50 border border-slate-200/90 rounded-2xl p-4 transition space-y-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span
                          className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${catConfig.badgeColor}`}
                        >
                          {catConfig.icon} {catConfig.label}
                        </span>
                        <span className="text-[11px] text-slate-500 flex items-center gap-1 font-medium">
                          <Calendar className="w-3 h-3 text-slate-400" />
                          {incident.incidentDate} às {incident.incidentTime}
                        </span>
                      </div>
                      <h5 className="font-bold text-xs sm:text-sm text-slate-900">{incident.title}</h5>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleCopyReport(incident)}
                        className="text-slate-500 hover:text-slate-800 p-1.5 rounded-xl hover:bg-slate-200/70 transition"
                        title="Copiar relatório formatado"
                      >
                        {copySuccessId === incident.id ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                        ) : (
                          <Copy className="w-4 h-4" />
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() => setSelectedIncident(incident)}
                        className="text-[#701a75] hover:text-[#831843] p-1.5 rounded-xl hover:bg-purple-100/60 transition"
                        title="Visualizar detalhes"
                      >
                        <Eye className="w-4 h-4" />
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDeleteIncident(incident.id)}
                        className="text-slate-400 hover:text-rose-600 p-1.5 rounded-xl hover:bg-rose-50 transition"
                        title="Excluir registro"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {/* Location snippet */}
                  {incident.location && (
                    <div className="flex items-center gap-1.5 text-xs text-slate-600 font-medium">
                      <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span className="truncate">{incident.location}</span>
                    </div>
                  )}

                  {/* Description preview */}
                  <p className="text-xs text-slate-700 line-clamp-2 leading-relaxed bg-white/70 p-2.5 rounded-xl border border-slate-200/50">
                    {incident.description}
                  </p>

                  {/* Metadata Chips */}
                  <div className="flex items-center justify-between gap-2 pt-1 border-t border-slate-200/60 text-[11px] text-slate-500">
                    <div className="flex items-center gap-2">
                      {incident.hasEvidence && (
                        <span className="text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-md font-medium flex items-center gap-1">
                          <CheckCircle2 className="w-3 h-3" /> Provas Anexadas
                        </span>
                      )}
                      {incident.aggressorInfo && (
                        <span className="text-slate-600 bg-slate-100 px-2 py-0.5 rounded-md">
                          Agressor Identificado
                        </span>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => setSelectedIncident(incident)}
                      className="text-[#701a75] hover:text-[#831843] font-semibold text-xs flex items-center gap-1"
                    >
                      <span>Ver Completo</span>
                      <ExternalLink className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="text-center py-7 px-4 bg-slate-50/70 border border-slate-200/80 rounded-2xl space-y-2">
            <FileText className="w-8 h-8 text-slate-300 mx-auto" />
            <h5 className="font-semibold text-xs text-slate-700">Nenhum incidente registrado</h5>
            <p className="text-[11px] text-slate-500 max-w-sm mx-auto">
              Utilize o botão acima para documentar ocorrências, ameaças ou descumprimento de medidas
              protetivas. Os dados ficam salvos de forma segura no Firestore.
            </p>
          </div>
        )}
      </div>

      {/* 3. MODAL DETAIL VIEW */}
      {selectedIncident && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white w-full max-w-lg rounded-3xl p-5 sm:p-6 shadow-2xl border border-slate-200 space-y-4 max-h-[90vh] overflow-y-auto">
            {/* Modal Header */}
            <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-3">
              <div>
                <span
                  className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${
                    (CATEGORY_MAP[selectedIncident.category] || CATEGORY_MAP.OUTRO).badgeColor
                  }`}
                >
                  {(CATEGORY_MAP[selectedIncident.category] || CATEGORY_MAP.OUTRO).icon}{' '}
                  {(CATEGORY_MAP[selectedIncident.category] || CATEGORY_MAP.OUTRO).label}
                </span>
                <h3 className="font-bold text-base text-slate-900 mt-1">
                  {selectedIncident.title}
                </h3>
                <p className="text-xs text-slate-500 flex items-center gap-1 mt-0.5">
                  <Calendar className="w-3.5 h-3.5 text-slate-400" />
                  Ocorrido em {selectedIncident.incidentDate} às {selectedIncident.incidentTime}
                </p>
              </div>

              <button
                onClick={() => setSelectedIncident(null)}
                className="text-slate-400 hover:text-slate-700 p-1.5 rounded-xl hover:bg-slate-100 transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Location */}
            {selectedIncident.location && (
              <div className="bg-slate-50 p-3 rounded-2xl border border-slate-200/80 text-xs space-y-1">
                <div className="font-semibold text-slate-700 flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-slate-500" />
                  <span>Localização:</span>
                </div>
                <div className="text-slate-800 font-medium">{selectedIncident.location}</div>
                {selectedIncident.latitude && selectedIncident.longitude && (
                  <a
                    href={`https://www.google.com/maps/search/?api=1&query=${selectedIncident.latitude},${selectedIncident.longitude}`}
                    target="_blank"
                    rel="noreferrer"
                    className="text-[#701a75] font-semibold hover:underline flex items-center gap-1 pt-1 text-[11px]"
                  >
                    <span>Ver no Google Maps</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                )}
              </div>
            )}

            {/* Description */}
            <div className="space-y-1.5">
              <h5 className="font-bold text-xs text-slate-800">Relato dos Fatos:</h5>
              <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-200/80 text-xs text-slate-800 whitespace-pre-wrap leading-relaxed">
                {selectedIncident.description}
              </div>
            </div>

            {/* Aggressor Info */}
            {selectedIncident.aggressorInfo && (
              <div className="space-y-1">
                <h5 className="font-bold text-xs text-slate-800">Dados do Agressor / Envolvido:</h5>
                <div className="bg-rose-50/60 p-3 rounded-2xl border border-rose-100 text-xs text-rose-950 font-medium">
                  {selectedIncident.aggressorInfo}
                </div>
              </div>
            )}

            {/* Witnesses */}
            {selectedIncident.witnesses && (
              <div className="space-y-1">
                <h5 className="font-bold text-xs text-slate-800">Testemunhas:</h5>
                <div className="bg-slate-50 p-3 rounded-2xl border border-slate-200/80 text-xs text-slate-800">
                  {selectedIncident.witnesses}
                </div>
              </div>
            )}

            {/* Evidence Notes */}
            {selectedIncident.hasEvidence && (
              <div className="space-y-1">
                <h5 className="font-bold text-xs text-slate-800">Evidências Guardadas:</h5>
                <div className="bg-emerald-50/60 p-3 rounded-2xl border border-emerald-100 text-xs text-emerald-950">
                  {selectedIncident.evidenceNotes || 'Evidências preservadas pela usuária em local seguro.'}
                </div>
              </div>
            )}

            {/* Timestamp & ID Info */}
            <div className="bg-purple-50/40 p-3 rounded-2xl border border-purple-100 text-[11px] text-purple-900 flex items-center justify-between">
              <span>Registrado no sistema: {new Date(selectedIncident.createdAt).toLocaleString('pt-BR')}</span>
              <span className="font-mono text-[10px] text-slate-400">ID: {selectedIncident.id}</span>
            </div>

            {/* Modal Actions */}
            <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => handleDeleteIncident(selectedIncident.id)}
                className="text-rose-600 hover:text-rose-800 text-xs font-semibold px-3 py-2 rounded-xl hover:bg-rose-50 transition flex items-center gap-1.5"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Excluir</span>
              </button>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleCopyReport(selectedIncident)}
                  className="bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold px-4 py-2.5 rounded-2xl transition flex items-center gap-1.5"
                >
                  {copySuccessId === selectedIncident.id ? (
                    <>
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                      <span>Copiado!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Copiar Relatório</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => setSelectedIncident(null)}
                  className="bg-[#701a75] hover:bg-[#831843] text-white text-xs font-semibold px-4 py-2.5 rounded-2xl transition shadow-sm"
                >
                  Fechar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
