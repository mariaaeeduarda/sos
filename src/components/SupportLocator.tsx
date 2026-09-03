import React, { useState, useMemo, useEffect, useRef } from 'react';
import { SupportCenter } from '../types';
import { useDeviceLocation } from '../hooks/useDeviceLocation';
import {
  getAllSupportCenters,
  saveCustomCenter,
  removeCustomCenter,
  searchOnlineDeamByCity,
  normalizeSearchText,
} from '../services/supportCentersService';
import {
  MapPin,
  Search,
  Phone,
  Navigation,
  Clock,
  Locate,
  Compass,
  CheckCircle2,
  Sparkles,
  ExternalLink,
  PlusCircle,
  Globe,
  Trash2,
  Building2,
  AlertCircle,
  Loader2,
  ShieldCheck,
  X,
  FileText,
} from 'lucide-react';
import { MapContainer, TileLayer, Marker, Popup, useMap, useMapEvents } from 'react-leaflet';
import L from 'leaflet';

// Fix leaflet icon default issues in bundlers
const DefaultIcon = L.icon({
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});
L.Marker.prototype.options.icon = DefaultIcon;

// Haversine distance calculator in KM
function getDistanceKm(lat1: number, lon1: number, lat2: number, lon2: number) {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

// Custom Leaflet DivIcon for User Location ("Você está aqui")
const createUserDivIcon = () =>
  L.divIcon({
    className: 'custom-user-marker',
    html: `
      <div style="position: relative; width: 28px; height: 28px; display: flex; align-items: center; justify-content: center;">
        <div style="position: absolute; width: 28px; height: 28px; background-color: #3b82f6; border-radius: 9999px; opacity: 0.5; animation: ping 1.5s cubic-bezier(0, 0, 0.2, 1) infinite;"></div>
        <div style="position: relative; width: 14px; height: 14px; background-color: #2563eb; border: 2.5px solid #ffffff; border-radius: 9999px; box-shadow: 0 2px 8px rgba(0,0,0,0.35);"></div>
      </div>
    `,
    iconSize: [28, 28],
    iconAnchor: [14, 14],
  });

// Custom Leaflet DivIcon for Support Centers
const createCenterDivIcon = (category: string, isSelected: boolean, isCustom?: boolean) => {
  let bgColor = '#701a75'; // DEAM
  let label = 'DEAM';
  if (isCustom) {
    bgColor = '#047857';
    label = '★ MINHA CIDADE';
  } else if (category === 'CRAM') {
    bgColor = '#db2777';
    label = 'CRAM';
  } else if (category === 'HOSPITAL') {
    bgColor = '#dc2626';
    label = 'HOSPITAL';
  } else if (category === 'DEFENSORIA') {
    bgColor = '#475569';
    label = 'DEFENSORIA';
  } else if (category === 'POLICIA') {
    bgColor = '#1e3a8a';
    label = 'POLÍCIA';
  }

  const borderStyle = isSelected
    ? 'border: 2.5px solid #f59e0b; transform: scale(1.15); box-shadow: 0 0 10px rgba(245, 158, 11, 0.9);'
    : 'border: 2px solid white; box-shadow: 0 2px 6px rgba(0,0,0,0.25);';

  return L.divIcon({
    className: 'custom-center-marker',
    html: `
      <div style="display: flex; flex-direction: column; align-items: center; cursor: pointer;">
        <div style="background-color: ${bgColor}; color: white; font-weight: 800; font-size: 10px; padding: 2.5px 7px; border-radius: 9999px; ${borderStyle} display: flex; align-items: center; gap: 3px; white-space: nowrap;">
          <span>${label}</span>
        </div>
        <div style="width: 0; height: 0; border-left: 5px solid transparent; border-right: 5px solid transparent; border-top: 6px solid ${bgColor}; margin-top: -1px;"></div>
      </div>
    `,
    iconSize: [60, 32],
    iconAnchor: [30, 32],
    popupAnchor: [0, -30],
  });
};

// Map controller to handle pan/fly-to and map center tracking
interface MapControllerProps {
  flyTarget: { lat: number; lng: number; zoom?: number } | null;
  onMapCenterChange: (lat: number, lng: number) => void;
}

const MapController: React.FC<MapControllerProps> = ({ flyTarget, onMapCenterChange }) => {
  const map = useMap();

  useMapEvents({
    moveend: () => {
      const center = map.getCenter();
      onMapCenterChange(center.lat, center.lng);
    },
  });

  useEffect(() => {
    if (flyTarget) {
      map.flyTo([flyTarget.lat, flyTarget.lng], flyTarget.zoom || 14, {
        duration: 1.2,
      });
    }
  }, [flyTarget, map]);

  return null;
};

export const SupportLocator: React.FC = () => {
  const userLocation = useDeviceLocation();
  const [centersList, setCentersList] = useState<SupportCenter[]>(() => getAllSupportCenters());
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('DEAM');
  const [selectedCenter, setSelectedCenter] = useState<SupportCenter | null>(null);

  // Online search state
  const [isSearchingOnline, setIsSearchingOnline] = useState(false);
  const [onlineSearchMessage, setOnlineSearchMessage] = useState<string | null>(null);

  // Add custom delegacia modal state
  const [showAddModal, setShowAddModal] = useState(false);
  const [newCenterName, setNewCenterName] = useState('');
  const [newCenterCity, setNewCenterCity] = useState('');
  const [newCenterState, setNewCenterState] = useState('SP');
  const [newCenterAddress, setNewCenterAddress] = useState('');
  const [newCenterPhone, setNewCenterPhone] = useState('');
  const [newCenterHours, setNewCenterHours] = useState('24 Horas');
  const [isSavingCustom, setIsSavingCustom] = useState(false);

  // Map viewport center tracking
  const [mapCurrentCenter, setMapCurrentCenter] = useState<{ lat: number; lng: number }>({
    lat: userLocation.lat || -23.5505,
    lng: userLocation.lng || -46.6333,
  });

  // Reference mode for distance calculations: 'GPS' (device) or 'MAP' (map center)
  const [pairingMode, setPairingMode] = useState<'GPS' | 'MAP'>('GPS');
  const [hasMapMoved, setHasMapMoved] = useState(false);

  // Fly-to target for the map
  const [flyTarget, setFlyTarget] = useState<{ lat: number; lng: number; zoom?: number } | null>(null);
  const mapContainerRef = useRef<HTMLDivElement>(null);

  // When user GPS is obtained for the first time, center the map on GPS
  useEffect(() => {
    if (userLocation.lat && userLocation.lng && !userLocation.loading) {
      setFlyTarget({ lat: userLocation.lat, lng: userLocation.lng, zoom: 13 });
      setMapCurrentCenter({ lat: userLocation.lat, lng: userLocation.lng });
    }
  }, [userLocation.lat, userLocation.lng, userLocation.loading]);

  const handleMapCenterChange = (lat: number, lng: number) => {
    setMapCurrentCenter({ lat, lng });
    setHasMapMoved(true);
  };

  // The reference coordinates used to calculate nearest delegacias
  const referenceCoords = useMemo(() => {
    if (pairingMode === 'MAP') {
      return mapCurrentCenter;
    }
    if (userLocation.lat && userLocation.lng) {
      return { lat: userLocation.lat, lng: userLocation.lng };
    }
    return mapCurrentCenter;
  }, [pairingMode, mapCurrentCenter, userLocation.lat, userLocation.lng]);

  // Filtered and sorted support centers
  const filteredCenters = useMemo(() => {
    const queryNorm = normalizeSearchText(searchQuery);

    return centersList
      .filter((center) => {
        const matchesCat =
          selectedCategory === 'TODAS' || center.category === selectedCategory;

        if (!matchesCat) return false;
        if (!queryNorm) return true;

        const nameNorm = normalizeSearchText(center.name);
        const cityNorm = normalizeSearchText(center.city);
        const stateNorm = normalizeSearchText(center.state);
        const addrNorm = normalizeSearchText(center.address);
        const neighNorm = normalizeSearchText(center.neighborhood);

        return (
          nameNorm.includes(queryNorm) ||
          cityNorm.includes(queryNorm) ||
          stateNorm.includes(queryNorm) ||
          addrNorm.includes(queryNorm) ||
          neighNorm.includes(queryNorm)
        );
      })
      .map((c) => {
        const distance = referenceCoords
          ? getDistanceKm(referenceCoords.lat, referenceCoords.lng, c.lat, c.lng)
          : null;
        return { ...c, distance };
      })
      .sort((a, b) => {
        // Keep user custom centers on top or sorted by distance
        if (a.distance === null) return 0;
        if (b.distance === null) return 0;
        return a.distance - b.distance;
      });
  }, [centersList, searchQuery, selectedCategory, referenceCoords]);

  // Handler to center map on a specific center
  const handleSelectCenter = (center: SupportCenter) => {
    setSelectedCenter(center);
    setFlyTarget({ lat: center.lat, lng: center.lng, zoom: 15 });
    if (mapContainerRef.current) {
      mapContainerRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  // Handler to center map back on user's GPS
  const handleCenterOnGPS = () => {
    if (userLocation.lat && userLocation.lng) {
      setPairingMode('GPS');
      setHasMapMoved(false);
      setFlyTarget({ lat: userLocation.lat, lng: userLocation.lng, zoom: 14 });
    } else {
      userLocation.refresh();
    }
  };

  // Handler to pair distance sorting with the current center of the map
  const handlePairWithMap = () => {
    setPairingMode('MAP');
    setHasMapMoved(false);
  };

  // Online search for DEAM via OpenStreetMap Nominatim
  const handleSearchOnline = async (overrideTerm?: string) => {
    const term = (overrideTerm || searchQuery).trim();
    if (!term) {
      setOnlineSearchMessage('Digite o nome da sua cidade no campo de busca para pesquisar online.');
      return;
    }

    setIsSearchingOnline(true);
    setOnlineSearchMessage(null);

    try {
      const results = await searchOnlineDeamByCity(term);
      if (results.length > 0) {
        // Merge into centers list without duplicates
        setCentersList((prev) => {
          const existingIds = new Set(prev.map((p) => p.id));
          const newToAdd = results.filter((r) => !existingIds.has(r.id));
          return [...newToAdd, ...prev];
        });

        const first = results[0];
        setSelectedCenter(first);
        setFlyTarget({ lat: first.lat, lng: first.lng, zoom: 14 });
        setOnlineSearchMessage(
          `Encontramos ${results.length} unidade(s) online em ${first.city}! Adicionadas ao mapa e à lista abaixo.`
        );
      } else {
        setOnlineSearchMessage(
          `Não encontramos delegacia cadastrada com o nome exato "${term}" no OpenStreetMap. Você pode cadastrar a da sua cidade no botão abaixo ou acessar a Delegacia Eletrônica 24h!`
        );
      }
    } catch (err) {
      console.error(err);
      setOnlineSearchMessage('Ocorreu um erro ao consultar o mapa online. Tente novamente.');
    } finally {
      setIsSearchingOnline(false);
    }
  };

  // Save new custom delegacia
  const handleSaveCustomCenter = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCenterName.trim() || !newCenterCity.trim()) {
      alert('Por favor, informe ao menos o nome da Delegacia e a Cidade.');
      return;
    }

    setIsSavingCustom(true);

    let lat = mapCurrentCenter.lat;
    let lng = mapCurrentCenter.lng;

    // Try to geocode the city/address with Nominatim
    try {
      const query = `${newCenterAddress} ${newCenterCity} ${newCenterState} Brasil`;
      const res = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(
          query
        )}&countrycodes=br&limit=1`,
        { headers: { 'User-Agent': 'SOSMulherApp/1.0' } }
      );
      if (res.ok) {
        const data = await res.json();
        if (data && data.length > 0) {
          lat = parseFloat(data[0].lat);
          lng = parseFloat(data[0].lon);
        }
      }
    } catch {
      // Fallback to map center or GPS
      if (userLocation.lat && userLocation.lng) {
        lat = userLocation.lat;
        lng = userLocation.lng;
      }
    }

    const created = saveCustomCenter({
      name: newCenterName.trim(),
      category: 'DEAM',
      address: newCenterAddress.trim() || 'Endereço registrado pela usuária',
      neighborhood: 'Central',
      city: newCenterCity.trim(),
      state: newCenterState.toUpperCase().trim(),
      phone: newCenterPhone.trim() || '(Consulte ou ligue 190)',
      hours: newCenterHours.trim() || '24 Horas',
      isOpen24h: newCenterHours.toLowerCase().includes('24'),
      lat,
      lng,
      notes: 'Delegacia cadastrada pela usuária para acesso rápido no SOS Mulher.',
    });

    setCentersList(getAllSupportCenters());
    setSelectedCenter(created);
    setFlyTarget({ lat: created.lat, lng: created.lng, zoom: 15 });
    setShowAddModal(false);
    setIsSavingCustom(false);

    // Reset inputs
    setNewCenterName('');
    setNewCenterCity('');
    setNewCenterAddress('');
    setNewCenterPhone('');
  };

  // Remove custom delegacia
  const handleDeleteCustom = (id: string, name: string) => {
    if (confirm(`Deseja remover a unidade "${name}" dos seus locais personalizados?`)) {
      removeCustomCenter(id);
      setCentersList(getAllSupportCenters());
      if (selectedCenter?.id === id) {
        setSelectedCenter(null);
      }
    }
  };

  const nearestDelegacia = useMemo(() => {
    return filteredCenters.find((c) => c.category === 'DEAM' && c.id !== 'deam-online-nacional') || filteredCenters[0];
  }, [filteredCenters]);

  const quickCities = [
    'São Paulo',
    'Santos',
    'Campinas',
    'Sorocaba',
    'Ribeirão Preto',
    'Rio de Janeiro',
    'Belo Horizonte',
    'Curitiba',
    'Porto Alegre',
    'Florianópolis',
    'Salvador',
    'Recife',
    'Fortaleza',
    'Brasília',
    'Goiânia',
    'Manaus',
    'Belém',
  ];

  return (
    <div className="space-y-4">
      {/* Header with Title and Add Button */}
      <div className="flex items-start justify-between gap-2">
        <div>
          <h2 className="text-xl font-black text-slate-900 flex items-center gap-2">
            <MapPin className="w-6 h-6 text-[#701a75]" />
            <span>Rede de Apoio & Delegacias</span>
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            DEAMs, Delegacias de Defesa da Mulher, Centros CRAM e atendimento policial em todo o Brasil.
          </p>
        </div>

        <button
          onClick={() => setShowAddModal(true)}
          className="bg-[#701a75] hover:bg-[#58135c] text-white text-xs font-bold px-3 py-2 rounded-2xl shadow-xs flex items-center gap-1.5 transition active:scale-95 touch-manipulation shrink-0 min-h-[40px]"
          title="Cadastrar DEAM da sua cidade se não estiver na lista"
        >
          <PlusCircle className="w-4 h-4" />
          <span className="hidden sm:inline">Adicionar</span> Minha Cidade
        </button>
      </div>

      {/* Official 24h Digital Emergency Banner (Delegacia Eletrônica da Mulher) */}
      <div className="bg-gradient-to-r from-purple-900 via-[#701a75] to-[#9d174d] text-white p-3.5 rounded-3xl shadow-sm border border-purple-300/30">
        <div className="flex items-start justify-between gap-3">
          <div className="space-y-1">
            <div className="flex items-center gap-1.5 flex-wrap">
              <ShieldCheck className="w-4 h-4 text-emerald-300 shrink-0" />
              <span className="text-[10px] font-black uppercase tracking-wider bg-white/20 px-2 py-0.5 rounded-full border border-white/30 text-emerald-200">
                Válido para QUALQUER Cidade do Brasil
              </span>
              <span className="text-[10px] font-bold text-amber-200 bg-amber-500/20 px-2 py-0.5 rounded-full">
                24 Horas Online
              </span>
            </div>
            <h3 className="text-xs sm:text-sm font-extrabold leading-snug">
              Delegacia Eletrônica da Mulher (Atendimento Digital Oficial)
            </h3>
            <p className="text-[11px] text-pink-100 leading-relaxed">
              Registre Boletim de Ocorrência (B.O.) e solicite <strong>Medida Protetiva de Urgência</strong> pela internet diretamente para a Polícia Civil, sem precisar sair de casa.
            </p>
          </div>

          <div className="shrink-0 flex flex-col gap-1.5 pt-1">
            <a
              href="https://www.delegaciaeletronica.policiacivil.sp.gov.br"
              target="_blank"
              rel="noopener noreferrer"
              className="bg-white hover:bg-pink-50 text-[#701a75] font-black text-xs px-3 py-2 rounded-2xl flex items-center justify-center gap-1 shadow-sm transition active:scale-95 touch-manipulation min-h-[40px]"
            >
              <span>Abrir B.O. Online</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
            <a
              href="tel:180"
              className="bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-[11px] px-3 py-1.5 rounded-2xl flex items-center justify-center gap-1 text-center transition active:scale-95 touch-manipulation"
            >
              <Phone className="w-3 h-3" />
              <span>Central 180</span>
            </a>
          </div>
        </div>
      </div>

      {/* Search Bar & City Selector */}
      <div className="space-y-2">
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setOnlineSearchMessage(null);
              }}
              onKeyDown={(e) => e.key === 'Enter' && handleSearchOnline()}
              placeholder="Digite o nome da sua cidade (ex: Santos, Campinas, Sorocaba, Curitiba...)"
              className="w-full bg-white border border-slate-200 rounded-2xl pl-10 pr-4 py-3 text-[16px] sm:text-xs focus:outline-none focus:border-[#701a75] shadow-xs"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3.5 top-3.5 text-slate-400 hover:text-slate-600"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <button
            onClick={() => handleSearchOnline()}
            disabled={isSearchingOnline}
            className="bg-[#701a75] hover:bg-[#58135c] text-white px-4 py-2.5 rounded-2xl text-xs font-bold flex items-center gap-1.5 shadow-xs transition active:scale-95 touch-manipulation shrink-0 disabled:opacity-50"
            title="Buscar unidades online no OpenStreetMap"
          >
            {isSearchingOnline ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Globe className="w-4 h-4" />
            )}
            <span className="hidden sm:inline">Buscar Online</span>
          </button>
        </div>

        {/* Quick Cities Chips */}
        <div className="flex gap-1.5 overflow-x-auto pb-1 no-scrollbar text-xs overscroll-x-contain">
          <span className="text-[11px] font-bold text-slate-400 py-1.5 shrink-0 flex items-center">
            Cidades:
          </span>
          {quickCities.map((city) => (
            <button
              key={city}
              onClick={() => {
                setSearchQuery(city);
                setOnlineSearchMessage(null);
              }}
              className={`px-3 py-1 rounded-full text-[11px] font-semibold transition shrink-0 touch-manipulation ${
                searchQuery.toLowerCase() === city.toLowerCase()
                  ? 'bg-[#701a75] text-white'
                  : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
              }`}
            >
              {city}
            </button>
          ))}
        </div>

        {/* Online search feedback notification */}
        {onlineSearchMessage && (
          <div className="bg-purple-50 border border-purple-200 p-3 rounded-2xl text-xs text-purple-900 flex items-start justify-between gap-2 animate-fadeIn">
            <div className="flex items-start gap-2">
              <Sparkles className="w-4 h-4 text-[#701a75] shrink-0 mt-0.5" />
              <span>{onlineSearchMessage}</span>
            </div>
            <button
              onClick={() => setOnlineSearchMessage(null)}
              className="text-purple-400 hover:text-purple-700 shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Category Filter Pills */}
        <div className="flex gap-1.5 overflow-x-auto pb-1 no-scrollbar text-xs overscroll-x-contain">
          {[
            { id: 'DEAM', label: 'Delegacias (DEAM / DDM)' },
            { id: 'TODAS', label: 'Todos os Locais' },
            { id: 'CRAM', label: 'Centros CRAM' },
            { id: 'HOSPITAL', label: 'Hospitais' },
            { id: 'DEFENSORIA', label: 'Defensoria' },
          ].map((cat) => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              className={`px-3.5 py-2 rounded-full font-bold whitespace-nowrap transition text-[11px] min-h-[38px] touch-manipulation active:scale-95 flex items-center justify-center ${
                selectedCategory === cat.id
                  ? 'bg-[#701a75] text-white shadow-xs'
                  : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      {/* Pairing Mode Indicator & Controls Bar */}
      <div className="bg-purple-50/80 border border-purple-200/80 rounded-2xl p-2.5 flex items-center justify-between text-xs gap-2 shadow-2xs">
        <div className="flex items-center gap-2 overflow-hidden">
          <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse shrink-0"></div>
          <div className="truncate">
            <span className="text-slate-500 font-medium">Pareado com: </span>
            <span className="font-extrabold text-[#701a75]">
              {pairingMode === 'GPS' ? 'Seu GPS em tempo real' : 'Centro do mapa'}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            onClick={handleCenterOnGPS}
            className={`px-3 py-1.5 rounded-xl font-bold flex items-center gap-1 transition text-[11px] min-h-[36px] touch-manipulation active:scale-95 ${
              pairingMode === 'GPS'
                ? 'bg-[#701a75] text-white shadow-xs'
                : 'bg-white text-slate-700 border border-purple-200 hover:bg-purple-100'
            }`}
            title="Centralizar no meu GPS"
          >
            <Locate className="w-3.5 h-3.5" />
            <span>Meu GPS</span>
          </button>

          <button
            onClick={handlePairWithMap}
            className={`px-3 py-1.5 rounded-xl font-bold flex items-center gap-1 transition text-[11px] min-h-[36px] touch-manipulation active:scale-95 ${
              pairingMode === 'MAP'
                ? 'bg-[#701a75] text-white shadow-xs'
                : 'bg-white text-slate-700 border border-purple-200 hover:bg-purple-100'
            }`}
            title="Ordenar a partir do centro visível do mapa"
          >
            <Compass className="w-3.5 h-3.5" />
            <span>No Mapa</span>
          </button>
        </div>
      </div>

      {/* Interactive Map View */}
      <div
        ref={mapContainerRef}
        className="h-72 w-full rounded-3xl overflow-hidden border border-slate-200 shadow-sm relative z-0"
      >
        <MapContainer
          center={[mapCurrentCenter.lat, mapCurrentCenter.lng]}
          zoom={12}
          scrollWheelZoom={true}
          style={{ height: '100%', width: '100%' }}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />

          <MapController
            flyTarget={flyTarget}
            onMapCenterChange={handleMapCenterChange}
          />

          {/* User Location Marker */}
          {userLocation.lat && userLocation.lng && (
            <Marker
              position={[userLocation.lat, userLocation.lng]}
              icon={createUserDivIcon()}
            >
              <Popup>
                <div className="p-1 text-center font-sans">
                  <span className="font-extrabold text-blue-700 text-xs block">
                    Sua Localização Atual
                  </span>
                  <span className="text-[10px] text-slate-500 block">
                    {userLocation.address || 'GPS Ativo'}
                  </span>
                </div>
              </Popup>
            </Marker>
          )}

          {/* Support Centers Markers */}
          {filteredCenters.map((center) => (
            <Marker
              key={center.id}
              position={[center.lat, center.lng]}
              icon={createCenterDivIcon(
                center.category,
                selectedCenter?.id === center.id,
                center.isUserCustom
              )}
              eventHandlers={{
                click: () => handleSelectCenter(center),
              }}
            >
              <Popup>
                <div className="p-1 space-y-1 font-sans text-left max-w-[220px]">
                  <div className="flex items-center gap-1 flex-wrap">
                    <span className="text-[9px] font-black uppercase text-[#701a75] bg-purple-100 px-1.5 py-0.5 rounded">
                      {center.category === 'DEAM' ? 'Delegacia da Mulher' : center.category}
                    </span>
                    {center.isUserCustom && (
                      <span className="text-[9px] font-bold text-emerald-700 bg-emerald-100 px-1.5 py-0.5 rounded">
                        Cadastrada por Você
                      </span>
                    )}
                    {center.isOpen24h && (
                      <span className="text-[9px] font-bold text-emerald-700 bg-emerald-100 px-1.5 py-0.5 rounded">
                        24h
                      </span>
                    )}
                  </div>
                  <h4 className="font-bold text-xs text-slate-900 leading-tight">
                    {center.name}
                  </h4>
                  <p className="text-[10px] text-slate-600">
                    {center.address}, {center.neighborhood} - {center.city}/{center.state}
                  </p>
                  <p className="text-[10px] font-semibold text-slate-700">
                    Tel: {center.phone}
                  </p>
                  <div className="pt-1 flex gap-1">
                    <a
                      href={`tel:${center.phone.replace(/\D/g, '')}`}
                      className="bg-[#701a75] text-white font-bold py-1 px-2 rounded-lg text-center text-[10px] flex-1 block"
                    >
                      Ligar
                    </a>
                    <a
                      href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                        `${center.name} ${center.address} ${center.city}`
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="bg-slate-100 text-slate-700 font-bold py-1 px-2 rounded-lg text-center text-[10px] block border border-slate-200"
                    >
                      Rota
                    </a>
                  </div>
                </div>
              </Popup>
            </Marker>
          ))}
        </MapContainer>
      </div>

      {/* Featured Nearest Center Banner */}
      {nearestDelegacia && (
        <div className="bg-gradient-to-r from-purple-900 to-[#701a75] text-white p-3.5 rounded-3xl shadow-sm flex items-center justify-between gap-3">
          <div className="space-y-0.5">
            <div className="flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-amber-300" />
              <span className="text-[10px] font-extrabold uppercase tracking-wider text-pink-200">
                Mais Próxima {pairingMode === 'GPS' ? 'de Você' : 'Desta Região'}
              </span>
            </div>
            <h4 className="font-bold text-xs leading-tight line-clamp-1">
              {nearestDelegacia.name}
            </h4>
            <p className="text-[11px] text-purple-200 line-clamp-1">
              {nearestDelegacia.address}, {nearestDelegacia.city}/{nearestDelegacia.state}
            </p>
          </div>

          <div className="flex flex-col items-end shrink-0 gap-1">
            {nearestDelegacia.distance !== null && nearestDelegacia.distance !== undefined && (
              <span className="bg-white/20 backdrop-blur-xs text-white text-[11px] font-black px-2 py-0.5 rounded-xl border border-white/30 whitespace-nowrap">
                {nearestDelegacia.distance < 1
                  ? `${Math.round(nearestDelegacia.distance * 1000)}m`
                  : `${nearestDelegacia.distance.toFixed(1)} km`}
              </span>
            )}
            <button
              onClick={() => handleSelectCenter(nearestDelegacia)}
              className="text-[10px] font-extrabold text-amber-300 hover:text-amber-200 underline"
            >
              Ver no Mapa
            </button>
          </div>
        </div>
      )}

      {/* Centers Cards List */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between text-xs font-bold text-slate-500 px-1">
          <span>Unidades Encontradas ({filteredCenters.length})</span>
          <span>
            {pairingMode === 'GPS' ? 'Mais próximas do seu GPS' : 'Mais próximas do mapa'}
          </span>
        </div>

        {filteredCenters.length === 0 ? (
          <div className="bg-white rounded-3xl p-6 text-center border border-slate-200 text-slate-600 text-xs space-y-3">
            <AlertCircle className="w-8 h-8 text-amber-500 mx-auto" />
            <div>
              <p className="font-extrabold text-sm text-slate-800">
                Nenhuma unidade cadastrada para &quot;{searchQuery}&quot;
              </p>
              <p className="text-slate-500 text-xs mt-1">
                Você pode buscar agora no banco online do OpenStreetMap ou cadastrar diretamente a Delegacia da sua cidade.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-2 pt-1">
              <button
                onClick={() => handleSearchOnline()}
                disabled={isSearchingOnline}
                className="w-full sm:w-auto bg-[#701a75] hover:bg-[#58135c] text-white font-bold py-2.5 px-4 rounded-2xl flex items-center justify-center gap-1.5 transition active:scale-95 touch-manipulation shadow-xs"
              >
                {isSearchingOnline ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Globe className="w-4 h-4" />
                )}
                <span>Buscar &quot;{searchQuery}&quot; Online</span>
              </button>

              <button
                onClick={() => {
                  setNewCenterCity(searchQuery);
                  setShowAddModal(true);
                }}
                className="w-full sm:w-auto bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2.5 px-4 rounded-2xl flex items-center justify-center gap-1.5 transition active:scale-95 touch-manipulation shadow-xs"
              >
                <PlusCircle className="w-4 h-4" />
                <span>Cadastrar Delegacia de {searchQuery || 'Minha Cidade'}</span>
              </button>
            </div>
          </div>
        ) : (
          filteredCenters.map((center) => {
            const isSelected = selectedCenter?.id === center.id;

            return (
              <div
                key={center.id}
                id={`center-${center.id}`}
                className={`bg-white rounded-3xl p-4 border transition space-y-2.5 ${
                  isSelected
                    ? 'border-purple-600 ring-2 ring-purple-100 shadow-md'
                    : 'border-slate-200/80 shadow-xs hover:border-pink-200'
                }`}
              >
                <div className="flex items-start justify-between">
                  <div>
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="text-[10px] font-extrabold text-[#701a75] bg-purple-50 px-2.5 py-0.5 rounded-full border border-purple-100 uppercase tracking-wider">
                        {center.category === 'DEAM'
                          ? 'Delegacia da Mulher'
                          : center.category === 'CRAM'
                          ? 'Centro de Referência'
                          : center.category}
                      </span>
                      {center.isUserCustom && (
                        <span className="text-[10px] font-black text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded-full border border-emerald-300">
                          ★ Sua Cidade
                        </span>
                      )}
                      {center.onlineSource && (
                        <span className="text-[10px] font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded-full border border-blue-200">
                          Encontrada Online
                        </span>
                      )}
                      {center.isOpen24h && (
                        <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                          24 Horas
                        </span>
                      )}
                    </div>

                    <h4 className="font-extrabold text-xs text-slate-900 mt-1.5">
                      {center.name}
                    </h4>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      {center.address}, {center.neighborhood} - {center.city}/{center.state}
                    </p>
                  </div>

                  <div className="flex flex-col items-end gap-1.5 ml-2 shrink-0">
                    {center.distance !== null && center.distance !== undefined && (
                      <span className="text-xs font-black text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-xl whitespace-nowrap">
                        {center.distance < 1
                          ? `${Math.round(center.distance * 1000)}m`
                          : `${center.distance.toFixed(1)} km`}
                      </span>
                    )}

                    {center.isUserCustom && (
                      <button
                        onClick={() => handleDeleteCustom(center.id, center.name)}
                        className="text-slate-400 hover:text-red-500 p-1 rounded-lg transition"
                        title="Remover unidade cadastrada"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2 text-[11px] text-slate-600 bg-slate-50 p-2 rounded-xl">
                  <Clock className="w-3.5 h-3.5 text-[#701a75] shrink-0" />
                  <span>{center.hours}</span>
                  {center.phone && (
                    <span className="ml-auto font-semibold text-slate-700">
                      {center.phone}
                    </span>
                  )}
                </div>

                {center.notes && (
                  <p className="text-[10px] text-slate-400 italic">
                    {center.notes}
                  </p>
                )}

                <div className="grid grid-cols-3 gap-2 pt-1">
                  <button
                    onClick={() => handleSelectCenter(center)}
                    className="bg-purple-50 hover:bg-purple-100 text-[#701a75] font-bold py-2.5 px-2 rounded-2xl text-xs flex items-center justify-center gap-1 border border-purple-200 transition active:scale-95 touch-manipulation min-h-[44px]"
                  >
                    <MapPin className="w-4 h-4 shrink-0" />
                    <span>No Mapa</span>
                  </button>

                  {center.officialUrl ? (
                    <a
                      href={center.officialUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="bg-[#701a75] hover:bg-[#58135c] text-white font-bold py-2.5 px-2 rounded-2xl text-xs flex items-center justify-center gap-1 shadow-xs transition active:scale-95 touch-manipulation min-h-[44px]"
                    >
                      <ExternalLink className="w-4 h-4 shrink-0" />
                      <span>Abrir Site</span>
                    </a>
                  ) : (
                    <a
                      href={`tel:${center.phone.replace(/\D/g, '') || '190'}`}
                      className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2.5 px-2 rounded-2xl text-xs flex items-center justify-center gap-1 shadow-xs transition active:scale-95 touch-manipulation min-h-[44px]"
                    >
                      <Phone className="w-4 h-4 shrink-0" />
                      <span>Ligar</span>
                    </a>
                  )}

                  <a
                    href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                      `${center.name} ${center.address} ${center.city}`
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold py-2.5 px-2 rounded-2xl text-xs flex items-center justify-center gap-1 border border-slate-200 transition active:scale-95 touch-manipulation min-h-[44px]"
                  >
                    <Navigation className="w-4 h-4 text-[#701a75] shrink-0" />
                    <span>Rota</span>
                  </a>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Modal: Adicionar Delegacia da Minha Cidade */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 animate-fadeIn">
          <div className="bg-white rounded-3xl max-w-md w-full p-5 sm:p-6 shadow-2xl border border-pink-100 space-y-4 max-h-[90dvh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-purple-100 text-[#701a75] flex items-center justify-center font-black">
                  <Building2 className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-black text-sm text-slate-900">
                    Cadastrar Delegacia da Minha Cidade
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    Ficará salva no seu app e visível no mapa imediatamente.
                  </p>
                </div>
              </div>
              <button
                onClick={() => setShowAddModal(false)}
                className="p-1.5 text-slate-400 hover:text-slate-600 rounded-xl"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveCustomCenter} className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-slate-700 block mb-1">
                  Nome da Delegacia / DEAM *
                </label>
                <input
                  type="text"
                  required
                  value={newCenterName}
                  onChange={(e) => setNewCenterName(e.target.value)}
                  placeholder="Ex: DDM Delegacia de Defesa da Mulher"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-xs focus:outline-none focus:border-[#701a75]"
                />
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div className="col-span-2">
                  <label className="font-bold text-slate-700 block mb-1">
                    Cidade *
                  </label>
                  <input
                    type="text"
                    required
                    value={newCenterCity}
                    onChange={(e) => setNewCenterCity(e.target.value)}
                    placeholder="Ex: Santos, Franca, Betim..."
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-xs focus:outline-none focus:border-[#701a75]"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">
                    UF *
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={2}
                    value={newCenterState}
                    onChange={(e) => setNewCenterState(e.target.value.toUpperCase())}
                    placeholder="SP"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-xs uppercase focus:outline-none focus:border-[#701a75]"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">
                  Endereço / Bairro (opcional)
                </label>
                <input
                  type="text"
                  value={newCenterAddress}
                  onChange={(e) => setNewCenterAddress(e.target.value)}
                  placeholder="Ex: Rua Central, 120 - Centro"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-xs focus:outline-none focus:border-[#701a75]"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">
                    Telefone / WhatsApp
                  </label>
                  <input
                    type="text"
                    value={newCenterPhone}
                    onChange={(e) => setNewCenterPhone(e.target.value)}
                    placeholder="(XX) 3333-0000"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-xs focus:outline-none focus:border-[#701a75]"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">
                    Horário de Funcionamento
                  </label>
                  <input
                    type="text"
                    value={newCenterHours}
                    onChange={(e) => setNewCenterHours(e.target.value)}
                    placeholder="24 Horas"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-xs focus:outline-none focus:border-[#701a75]"
                  />
                </div>
              </div>

              <div className="bg-purple-50 p-2.5 rounded-xl text-[11px] text-purple-800 flex items-start gap-2">
                <Sparkles className="w-4 h-4 text-[#701a75] shrink-0 mt-0.5" />
                <span>
                  O aplicativo tentará geolocalizar automaticamente a sua delegacia no mapa pelo endereço e cidade informados.
                </span>
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold py-2.5 rounded-xl transition"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={isSavingCustom}
                  className="flex-1 bg-[#701a75] hover:bg-[#58135c] text-white font-bold py-2.5 rounded-xl shadow-xs transition flex items-center justify-center gap-1.5 disabled:opacity-50"
                >
                  {isSavingCustom ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <CheckCircle2 className="w-4 h-4" />
                  )}
                  <span>Salvar Delegacia</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
