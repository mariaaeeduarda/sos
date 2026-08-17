import React, { useState } from 'react';
import { MapPin, Phone, Clock, Navigation, Search, Building2, PhoneCall, Shield } from 'lucide-react';
import { SUPPORT_CENTERS } from '../data/supportData';
import { SupportCenter, ServiceCategory } from '../types';

interface SupportLocatorProps {
  initialCategory?: ServiceCategory | null;
}

export const SupportLocator: React.FC<SupportLocatorProps> = ({ initialCategory }) => {
  const [selectedCategory, setSelectedCategory] = useState<string>(initialCategory || 'ALL');
  const [selectedState, setSelectedState] = useState<string>('ALL');
  const [searchTerm, setSearchTerm] = useState<string>('');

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
      {/* Lista de Contatos de Emergência Card */}
      <div className="bg-white p-5 rounded-3xl border border-slate-200/80 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <div className="flex items-center gap-2">
              <div className="p-2 bg-[#fce7f3] text-[#701a75] rounded-xl">
                <PhoneCall className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-base text-slate-900">
                  Lista de Contatos de Emergência
                </h3>
                <p className="text-xs text-slate-500">
                  Delegacias Especializadas (DEAM), CRAM, CREAS e Batalhões da PM
                </p>
              </div>
            </div>
          </div>
          <span className="text-[11px] font-semibold text-[#831843] bg-[#fce7f3] px-3 py-1 rounded-full border border-pink-200 self-start sm:self-auto">
            {filteredUnits.length} locais de apoio
          </span>
        </div>

        {/* Inputs & Category Chips */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-1">
          <div className="relative sm:col-span-2">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
            <input
              type="text"
              placeholder="Buscar por cidade, bairro ou nome..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-2xl text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:border-pink-300 focus:bg-white transition"
            />
          </div>

          <div>
            <select
              value={selectedState}
              onChange={(e) => setSelectedState(e.target.value)}
              className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-2xl text-xs text-slate-700 focus:outline-none focus:border-pink-300 focus:bg-white transition cursor-pointer"
            >
              <option value="ALL">Todos os Estados</option>
              <option value="MG">Minas Gerais (MG)</option>
              <option value="SP">São Paulo (SP)</option>
              <option value="RJ">Rio de Janeiro (RJ)</option>
              <option value="DF">Distrito Federal (DF)</option>
            </select>
          </div>
        </div>

        {/* Category Pill Buttons */}
        <div className="flex flex-wrap gap-2 pt-1">
          {[
            { id: 'ALL', label: 'Todas Unidades' },
            { id: 'DEAM', label: 'Delegacias (DEAM / PC)' },
            { id: 'CRAM', label: 'CRAM / Acolhimento' },
          ].map((cat) => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition ${
                selectedCategory === cat.id
                  ? 'bg-[#fbcfe8] text-[#701a75] shadow-xs'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200/70 border border-slate-200/60'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      {/* Units List */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        {filteredUnits.length === 0 ? (
          <div className="col-span-full py-10 text-center bg-white rounded-3xl border border-slate-200 p-6 text-slate-500 text-xs shadow-xs">
            Nenhuma unidade encontrada para esses filtros. Tente pesquisar por sua cidade ou estado.
          </div>
        ) : (
          filteredUnits.map((unit) => (
            <div
              key={unit.id}
              className="bg-white hover:border-pink-200 rounded-3xl p-5 border border-slate-200/80 transition-all flex flex-col justify-between shadow-xs hover:shadow-md"
            >
              <div>
                <div className="flex justify-between items-start gap-2 mb-2">
                  <span className={`text-[10px] font-bold tracking-wide uppercase px-2.5 py-0.5 rounded-full ${
                    unit.category === 'DEAM' 
                      ? 'bg-slate-100 text-slate-700 border border-slate-200' 
                      : 'bg-pink-50 text-[#831843] border border-pink-200'
                  }`}>
                    {unit.category === 'DEAM' ? 'Delegacia Especializada' : 'Acolhimento CRAM'}
                  </span>
                  <span className="text-[11px] font-semibold text-slate-500">
                    {unit.city} - {unit.state}
                  </span>
                </div>

                <h4 className="font-bold text-sm text-slate-900 leading-snug mt-1">{unit.name}</h4>

                <div className="space-y-1.5 mt-3 text-xs text-slate-600">
                  <div className="flex items-start gap-2">
                    <MapPin className="w-3.5 h-3.5 text-[#701a75] shrink-0 mt-0.5" />
                    <span>{unit.address}, {unit.neighborhood}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Clock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span className="text-slate-700 font-medium">{unit.hours}</span>
                  </div>
                  {unit.notes && (
                    <div className="text-[11px] text-slate-600 bg-slate-50 border border-slate-150 p-2.5 rounded-2xl mt-2">
                      {unit.notes}
                    </div>
                  )}
                </div>
              </div>

              {/* Bottom Actions */}
              <div className="flex items-center gap-2 mt-4 pt-3 border-t border-slate-100">
                <a
                  href={`tel:${unit.phone.replace(/\D/g, '')}`}
                  className="flex-1 bg-slate-900 hover:bg-slate-800 text-white font-medium py-2.5 rounded-2xl text-xs flex items-center justify-center gap-1.5 transition shadow-xs"
                >
                  <Phone className="w-3.5 h-3.5" /> {unit.phone}
                </a>
                <a
                  href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${unit.name} ${unit.address} ${unit.city}`)}`}
                  target="_blank"
                  rel="noreferrer"
                  className="bg-[#fce7f3] hover:bg-pink-200 text-[#831843] border border-pink-200 px-3.5 py-2.5 rounded-2xl text-xs font-semibold flex items-center gap-1.5 transition"
                  title="Abrir no Google Maps"
                >
                  <Navigation className="w-3.5 h-3.5 text-[#701a75]" /> Rotas
                </a>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
