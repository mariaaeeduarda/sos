import React, { useState } from 'react';
import { MapPin, Phone, Clock, Navigation, Search, Building2, Filter, ExternalLink } from 'lucide-react';
import { SUPPORT_CENTERS } from '../data/supportData';
import { SupportCenter, ServiceCategory } from '../types';

interface SupportLocatorProps {
  initialCategory?: ServiceCategory | null;
}

export const SupportLocator: React.FC<SupportLocatorProps> = ({ initialCategory }) => {
  const [selectedCategory, setSelectedCategory] = useState<string>(initialCategory || 'ALL');
  const [selectedState, setSelectedState] = useState<string>('ALL');
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [activeUnit, setActiveUnit] = useState<SupportCenter | null>(null);

  const filteredUnits = SUPPORT_CENTERS.filter((unit) => {
    const matchesCat = selectedCategory === 'ALL' || unit.category === selectedCategory;
    const matchesState = selectedState === 'ALL' || unit.state === selectedState;
    const matchesSearch =
      searchTerm === '' ||
      unit.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      unit.city.toLowerCase().includes(searchTerm.toLowerCase()) ||
      unit.address.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesCat && matchesState && matchesSearch;
  });

  return (
    <div className="space-y-4">
      {/* Search & Filter Header */}
      <div className="bg-[#25162a] p-5 sm:p-6 rounded-3xl border border-white/5 shadow-xl space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="font-bold text-lg text-white flex items-center gap-2">
              <Building2 className="w-5 h-5 text-pink-400" />
              <span>Rede de Apoio (Nova Serrana e Região)</span>
            </h3>
            <p className="text-xs text-pink-200/60 mt-0.5">
              Delegacias especializadas (DEAM), CRAM / CREAS e batalhões policiais
            </p>
          </div>
          <span className="text-xs font-semibold text-pink-300 bg-pink-500/10 px-3 py-1 rounded-full border border-pink-500/20 self-start sm:self-auto">
            {filteredUnits.length} unidades encontradas
          </span>
        </div>

        {/* Inputs & Category Chips */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
          <div className="relative sm:col-span-2">
            <Search className="w-4 h-4 text-pink-300/50 absolute left-3.5 top-3" />
            <input
              type="text"
              placeholder="Buscar por cidade, bairro ou nome da delegacia..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-3.5 py-2.5 bg-[#2d1b36] border border-white/10 rounded-2xl text-xs text-white placeholder-pink-200/40 focus:outline-none focus:border-pink-500/60 transition"
            />
          </div>

          <div>
            <select
              value={selectedState}
              onChange={(e) => setSelectedState(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-[#2d1b36] border border-white/10 rounded-2xl text-xs text-white focus:outline-none focus:border-pink-500/60 transition cursor-pointer"
            >
              <option value="ALL" className="bg-[#25162a]">Todos os Estados</option>
              <option value="MG" className="bg-[#25162a]">Minas Gerais (MG - Nova Serrana)</option>
              <option value="SP" className="bg-[#25162a]">São Paulo (SP)</option>
              <option value="RJ" className="bg-[#25162a]">Rio de Janeiro (RJ)</option>
              <option value="DF" className="bg-[#25162a]">Distrito Federal (DF)</option>
            </select>
          </div>
        </div>

        {/* Category Pill Buttons */}
        <div className="flex flex-wrap gap-2 pt-1">
          {[
            { id: 'ALL', label: 'Todas Unidades' },
            { id: 'DEAM', label: 'Delegacias (DEAM / PC)' },
            { id: 'CRAM', label: 'CRAM / CREAS (Acolhimento)' },
          ].map((cat) => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition ${
                selectedCategory === cat.id
                  ? 'bg-gradient-to-r from-pink-500 to-purple-600 text-white shadow-md'
                  : 'bg-[#2d1b36] text-pink-200/70 hover:bg-[#3a2245] hover:text-white border border-white/5'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      {/* Units List */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredUnits.length === 0 ? (
          <div className="col-span-full py-10 text-center bg-[#25162a] rounded-3xl border border-white/5 p-6 text-pink-200/60 text-xs">
            Nenhuma unidade encontrada para os filtros selecionados. Tente buscar por "Nova Serrana" ou limpar a busca.
          </div>
        ) : (
          filteredUnits.map((unit) => (
            <div
              key={unit.id}
              className="bg-[#2d1b36] hover:bg-[#3a2245] rounded-3xl p-5 border border-white/5 shadow-xl transition-all flex flex-col justify-between group"
            >
              <div>
                <div className="flex justify-between items-start gap-2 mb-2.5">
                  <span className={`text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full ${
                    unit.category === 'DEAM' 
                      ? 'bg-purple-500/20 text-purple-300 border border-purple-500/30' 
                      : 'bg-pink-500/20 text-pink-300 border border-pink-500/30'
                  }`}>
                    {unit.category === 'DEAM' ? 'DEAM - Polícia Civil' : 'CRAM / CREAS - Acolhimento'}
                  </span>
                  <span className="text-[11px] font-bold text-pink-200/50">
                    {unit.city} - {unit.state}
                  </span>
                </div>

                <h4 className="font-bold text-sm text-white leading-snug group-hover:text-pink-200 transition">{unit.name}</h4>

                <div className="space-y-2 mt-3 text-xs text-pink-200/70">
                  <div className="flex items-start gap-2">
                    <MapPin className="w-4 h-4 text-pink-400 flex-shrink-0 mt-0.5" />
                    <span>{unit.address}, {unit.neighborhood}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-purple-400 flex-shrink-0" />
                    <span className="font-semibold text-pink-100">{unit.hours}</span>
                  </div>
                  {unit.notes && (
                    <div className="text-[11px] text-pink-200 bg-pink-500/10 border border-pink-500/20 p-2.5 rounded-2xl mt-2.5">
                      💡 {unit.notes}
                    </div>
                  )}
                </div>
              </div>

              {/* Bottom Actions */}
              <div className="flex items-center gap-2 mt-5 pt-3.5 border-t border-white/5">
                <a
                  href={`tel:${unit.phone.replace(/\D/g, '')}`}
                  className="flex-1 bg-gradient-to-r from-pink-500 to-purple-600 hover:from-pink-600 hover:to-purple-700 text-white font-bold py-2.5 rounded-2xl text-xs flex items-center justify-center gap-1.5 transition shadow-md"
                >
                  <Phone className="w-3.5 h-3.5" /> {unit.phone}
                </a>
                <a
                  href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${unit.name} ${unit.address} ${unit.city}`)}`}
                  target="_blank"
                  rel="noreferrer"
                  className="bg-[#25162a] hover:bg-white/10 text-pink-200 font-bold px-3.5 py-2.5 rounded-2xl text-xs flex items-center gap-1.5 border border-white/10 transition"
                  title="Abrir no Google Maps"
                >
                  <Navigation className="w-3.5 h-3.5 text-pink-400" /> Mapa
                </a>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
