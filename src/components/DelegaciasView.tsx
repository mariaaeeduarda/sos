import React, { useState, useMemo, useEffect, useRef } from 'react';
import { SupportCenter } from '../types';
import { useDeviceLocation } from '../hooks/useDeviceLocation';
import { OnlineBoSection } from './OnlineBoSection';
import {
  getAllSupportCenters,
  saveCustomCenter,
  removeCustomCenter,
  searchOnlineDeamByCity,
  normalizeSearchText,
  getDistanceKm,
  formatDistance,
  getDirectionsMapUrl,
} from '../services/supportCentersService';
import {
  Building2,
  Search,
  Phone,
  Navigation,
  Clock,
  Locate,
  Compass,
  CheckCircle2,
  ExternalLink,
  Plus,
  Globe,
  Trash2,
  AlertCircle,
  Loader2,
  ShieldCheck,
  X,
  MapPin,
  List,
  Map as MapIcon,
  Copy,
  Check,
  Filter,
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
  shadowSize: [41, 41],
});
L.Marker.prototype.options.icon = DefaultIcon;

// Custom Leaflet DivIcon for User Location
const createUserDivIcon = () =>
  L.divIcon({
    className: 'custom-user-marker',
    html: `
      <div style="position: relative; width: 26px; height: 26px; display: flex; align-items: center; justify-content: center;">
        <div style="position: absolute; width: 26px; height: 26px; background-color: #3b82f6; border-radius: 9999px; opacity: 0.4; animation: ping 1.5s cubic-bezier(0, 0, 0.2, 1) infinite;"></div>
        <div style="position: relative; width: 13px; height: 13px; background-color: #2563eb; border: 2.5px solid #ffffff; border-radius: 9999px; box-shadow: 0 2px 6px rgba(0,0,0,0.3);"></div>
      </div>
    `,
    iconSize: [26, 26],
    iconAnchor: [13, 13],
  });

// Custom Leaflet DivIcon for Delegacias
const createDelegaciaDivIcon = (isSelected: boolean, isCustom?: boolean) => {
  const bgColor = isCustom ? '#047857' : '#701a75';
  const label = isCustom ? 'MINHA CIDADE' : 'DEAM';
  const borderStyle = isSelected
    ? 'border: 2px solid #f59e0b; transform: scale(1.1); box-shadow: 0 0 10px rgba(245, 158, 11, 0.8);'
    : 'border: 2px solid white; box-shadow: 0 2px 6px rgba(0,0,0,0.25);';

  return L.divIcon({
    className: 'custom-delegacia-marker',
    html: `
      <div style="display: flex; flex-direction: column; align-items: center; cursor: pointer;">
        <div style="background-color: ${bgColor}; color: white; font-weight: 800; font-size: 10px; padding: 2px 7px; border-radius: 9999px; ${borderStyle} display: flex; align-items: center; gap: 3px; white-space: nowrap;">
          <span>${label}</span>
        </div>
        <div style="width: 0; height: 0; border-left: 5px solid transparent; border-right: 5px solid transparent; border-top: 5px solid ${bgColor}; margin-top: -1px;"></div>
      </div>
    `,
    iconSize: [60, 30],
    iconAnchor: [30, 30],
    popupAnchor: [0, -28],
  });
};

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
        duration: 1,
      });
    }
  }, [flyTarget, map]);

  return null;
};

type ViewMode = 'LIST' | 'MAP';
type FilterScope = 'ALL' | '24H' | 'MY_CITY' | 'ONLINE';

export const DelegaciasView: React.FC = () => {
  const userLocation = useDeviceLocation();
  const [centersList, setCentersList] = useState<SupportCenter[]>(() => getAllSupportCenters());
  const [viewMode, setViewMode] = useState<ViewMode>('LIST');
  const [searchQuery, setSearchQuery] = useState('');
  const [filterScope, setFilterScope] = useState<FilterScope>('ALL');
  const [selectedCenter, setSelectedCenter] = useState<SupportCenter | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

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

  const [flyTarget, setFlyTarget] = useState<{ lat: number; lng: number; zoom?: number } | null>(null);
  const mapContainerRef = useRef<HTMLDivElement>(null);

  // When user GPS is obtained, set map center
  useEffect(() => {
    if (userLocation.lat && userLocation.lng && !userLocation.loading) {
      setMapCurrentCenter({ lat: userLocation.lat, lng: userLocation.lng });
    }
  }, [userLocation.lat, userLocation.lng, userLocation.loading]);

  const handleMapCenterChange = (lat: number, lng: number) => {
    setMapCurrentCenter({ lat, lng });
  };

  // Only keep Delegacias (DEAM/DDM and Police units) and compute real distances if userLocation is available
  const { delegaciasWithDistances, searchRadiusKm, isRadiusExpanded, hasUserLocation } = useMemo(() => {
    const hasGps = typeof userLocation.lat === 'number' && typeof userLocation.lng === 'number';

    // Filter strictly for Delegacias
    const delegaciasOnly = centersList.filter(
      (c) => c.category === 'DEAM' || c.category === 'POLICIA' || c.isUserCustom
    );

    if (!hasGps) {
      return {
        delegaciasWithDistances: delegaciasOnly.map((center) => ({
          ...center,
          distance: undefined,
          formattedDistance: undefined,
          mapsUrl: getDirectionsMapUrl(center.lat, center.lng, center.name),
        })),
        searchRadiusKm: 50,
        isRadiusExpanded: false,
        hasUserLocation: false,
      };
    }

    const userLat = userLocation.lat as number;
    const userLng = userLocation.lng as number;

    const mapped = delegaciasOnly.map((center) => {
      const dist = getDistanceKm(userLat, userLng, center.lat, center.lng);
      return {
        ...center,
        distance: Math.round(dist * 10) / 10,
        formattedDistance: formatDistance(dist),
        mapsUrl: getDirectionsMapUrl(center.lat, center.lng, center.name),
      };
    });

    mapped.sort((a, b) => (a.distance ?? 9999) - (b.distance ?? 9999));

    // Calculate effective radius
    let radius = 50;
    let expanded = false;
    const within50 = mapped.filter((c) => (c.distance ?? 9999) <= 50);

    if (within50.length === 0 && mapped.length > 0) {
      const tiers = [75, 100, 150, 200, 250];
      for (const tier of tiers) {
        const withinTier = mapped.filter((c) => (c.distance ?? 9999) <= tier);
        if (withinTier.length > 0) {
          radius = tier;
          expanded = true;
          break;
        }
      }
    }

    return {
      delegaciasWithDistances: mapped,
      searchRadiusKm: radius,
      isRadiusExpanded: expanded,
      hasUserLocation: true,
    };
  }, [centersList, userLocation.lat, userLocation.lng]);

  // Filter based on search and selected filter chip
  const filteredDelegacias = useMemo(() => {
    let result = delegaciasWithDistances;

    // Filter scope
    if (filterScope === '24H') {
      result = result.filter((c) => c.isOpen24h || c.hours.toLowerCase().includes('24'));
    } else if (filterScope === 'MY_CITY') {
      const userCity = normalizeSearchText(userLocation.city || '');
      if (userCity) {
        result = result.filter(
          (c) =>
            normalizeSearchText(c.city).includes(userCity) ||
            userCity.includes(normalizeSearchText(c.city))
        );
      }
    }

    // Search query
    if (searchQuery.trim()) {
      const q = normalizeSearchText(searchQuery);
      result = result.filter(
        (c) =>
          normalizeSearchText(c.name).includes(q) ||
          normalizeSearchText(c.city).includes(q) ||
          normalizeSearchText(c.neighborhood).includes(q) ||
          normalizeSearchText(c.address).includes(q) ||
          normalizeSearchText(c.state).includes(q)
      );
    }

    return result;
  }, [delegaciasWithDistances, filterScope, searchQuery, userLocation.city]);

  // Nearest Delegacia (only when GPS is available)
  const nearestDelegacia = useMemo(() => {
    if (!hasUserLocation) return null;
    return (
      filteredDelegacias.find((c) => c.category === 'DEAM' && c.id !== 'deam-online-nacional') ||
      filteredDelegacias[0] ||
      null
    );
  }, [filteredDelegacias, hasUserLocation]);

  // Handle selecting a center to view on map
  const handleSelectCenter = (center: SupportCenter) => {
    setSelectedCenter(center);
    setFlyTarget({ lat: center.lat, lng: center.lng, zoom: 15 });
    setViewMode('MAP');
    setTimeout(() => {
      if (mapContainerRef.current) {
        mapContainerRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }, 100);
  };

  // Copy full address to clipboard
  const handleCopyAddress = (center: SupportCenter) => {
    const text = `${center.name}\n${center.address}, ${center.neighborhood} - ${center.city}/${center.state}\nTel: ${center.phone}`;
    navigator.clipboard.writeText(text);
    setCopiedId(center.id);
    setTimeout(() => setCopiedId(null), 2500);
  };

  // Online search via Nominatim
  const handleSearchOnline = async () => {
    if (!searchQuery.trim()) return;
    setIsSearchingOnline(true);
    setOnlineSearchMessage(null);

    try {
      const found = await searchOnlineDeamByCity(searchQuery);
      if (found.length > 0) {
        setCentersList((prev) => {
          const existingIds = new Set(prev.map((c) => c.id));
          const newItems = found.filter((f) => !existingIds.has(f.id));
          return [...newItems, ...prev];
        });
        setOnlineSearchMessage(
          `Encontramos ${found.length} unidade(s) policial(is) em "${searchQuery}".`
        );
        if (found[0]) {
          setFlyTarget({ lat: found[0].lat, lng: found[0].lng, zoom: 14 });
        }
      } else {
        setOnlineSearchMessage(
          `Nenhuma delegacia oficial encontrada online para "${searchQuery}". Você pode cadastrar uma unidade local abaixo.`
        );
      }
    } catch {
      setOnlineSearchMessage('Não foi possível consultar a base online no momento.');
    } finally {
      setIsSearchingOnline(false);
    }
  };

  // Save custom delegacia
  const handleSaveCustomCenter = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCenterName.trim() || !newCenterCity.trim()) {
      alert('Informe ao menos o nome da Delegacia e a Cidade.');
      return;
    }

    setIsSavingCustom(true);
    let lat = userLocation.lat || -23.5505;
    let lng = userLocation.lng || -46.6333;

    try {
      const query = `${newCenterAddress} ${newCenterCity} ${newCenterState} Brasil`;
      const res = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(
          query
        )}&countrycodes=br&limit=1`,
        { headers: { 'User-Agent': 'SOSMulherDelegacias/1.0' } }
      );
      if (res.ok) {
        const data = await res.json();
        if (data && data.length > 0) {
          lat = parseFloat(data[0].lat);
          lng = parseFloat(data[0].lon);
        }
      }
    } catch {}

    const created = saveCustomCenter({
      name: newCenterName.trim(),
      category: 'DEAM',
      address: newCenterAddress.trim() || 'Endereço cadastrado pela usuária',
      neighborhood: 'Central',
      city: newCenterCity.trim(),
      state: newCenterState.toUpperCase().trim(),
      phone: newCenterPhone.trim() || '(Consulte ou ligue 190)',
      hours: newCenterHours.trim() || '24 Horas',
      isOpen24h: newCenterHours.toLowerCase().includes('24'),
      lat,
      lng,
      notes: 'Delegacia cadastrada pela usuária para atendimento rápido.',
    });

    setCentersList(getAllSupportCenters());
    setSelectedCenter(created);
    setShowAddModal(false);
    setIsSavingCustom(false);
    setNewCenterName('');
    setNewCenterCity('');
    setNewCenterAddress('');
    setNewCenterPhone('');
  };

  const handleDeleteCustom = (id: string, name: string) => {
    if (confirm(`Remover "${name}" dos seus locais salvos?`)) {
      removeCustomCenter(id);
      setCentersList(getAllSupportCenters());
      if (selectedCenter?.id === id) setSelectedCenter(null);
    }
  };

  return (
    <div className="space-y-3.5 max-w-md sm:max-w-2xl mx-auto w-full pb-4">
      {/* 1. CLEAN HEADER (Anti-Slop: Pure typography, balanced spacing, no shouting badges) */}
      <div className="flex items-center justify-between gap-3 pt-1">
        <div>
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-purple-100 text-[#701a75] flex items-center justify-center font-black">
              <Building2 className="w-4.5 h-4.5" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-black text-slate-900 leading-tight tracking-tight">
                Delegacias da Mulher
              </h2>
              <p className="text-xs text-slate-500 font-medium">
                Atendimento presencial e plantões 24 horas (DEAM / DDM)
              </p>
            </div>
          </div>
        </div>

        {/* Add custom button */}
        <button
          onClick={() => setShowAddModal(true)}
          className="bg-purple-50 hover:bg-purple-100 text-[#701a75] border border-purple-200/80 text-xs font-bold px-3 py-2 rounded-2xl flex items-center gap-1.5 transition active:scale-95 touch-manipulation min-h-[38px] shrink-0"
          title="Cadastrar delegacia da sua cidade"
        >
          <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
          <span className="hidden xs:inline">Adicionar</span>
        </button>
      </div>

      {/* 2. OFFICIAL 24H ONLINE POLICE STATION (Dynamic based on user current location) */}
      <OnlineBoSection
        locationState={userLocation.state}
        locationCity={userLocation.city}
        locationLat={userLocation.lat}
        locationLng={userLocation.lng}
        locationLoading={userLocation.loading}
      />

      {/* 3. SEARCH & SMART VIEW TOGGLE BAR */}
      <div className="space-y-2">
        {/* Search input */}
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setOnlineSearchMessage(null);
            }}
            onKeyDown={(e) => e.key === 'Enter' && handleSearchOnline()}
            placeholder="Buscar por cidade ou delegacia (ex: Campinas, Sé, Curitiba...)"
            className="w-full bg-white border border-slate-200 rounded-2xl pl-10 pr-10 py-3 text-[16px] sm:text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#701a75] shadow-2xs"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-3.5 top-3.5 text-slate-400 hover:text-slate-600 p-0.5"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* View Switcher (Lista vs Mapa) & Quick Filter Chips */}
        <div className="flex items-center justify-between gap-2 pt-0.5">
          {/* Filter scope chips */}
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5">
            {[
              { id: 'ALL', label: 'Todas as Delegacias' },
              { id: '24H', label: 'Plantão 24 Horas' },
              ...(userLocation.city
                ? [{ id: 'MY_CITY', label: `Minha Cidade (${userLocation.city})` }]
                : []),
            ].map((chip) => (
              <button
                key={chip.id}
                onClick={() => setFilterScope(chip.id as FilterScope)}
                className={`px-3 py-1.5 rounded-full text-[11px] font-bold whitespace-nowrap transition touch-manipulation active:scale-95 ${
                  filterScope === chip.id
                    ? 'bg-[#701a75] text-white shadow-2xs'
                    : 'bg-white text-slate-600 border border-slate-200/80 hover:bg-slate-50'
                }`}
              >
                {chip.label}
              </button>
            ))}
          </div>

          {/* View Mode Toggle (Lista / Mapa) */}
          <div className="bg-slate-100 p-1 rounded-2xl flex items-center shrink-0 border border-slate-200/80">
            <button
              onClick={() => setViewMode('LIST')}
              className={`flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-bold transition touch-manipulation ${
                viewMode === 'LIST'
                  ? 'bg-white text-[#701a75] shadow-xs'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
              title="Visualizar em lista"
            >
              <List className="w-3.5 h-3.5" />
              <span className="hidden xs:inline text-[11px]">Lista</span>
            </button>

            <button
              onClick={() => setViewMode('MAP')}
              className={`flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-bold transition touch-manipulation ${
                viewMode === 'MAP'
                  ? 'bg-white text-[#701a75] shadow-xs'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
              title="Visualizar no mapa interativo"
            >
              <MapIcon className="w-3.5 h-3.5" />
              <span className="hidden xs:inline text-[11px]">Mapa</span>
            </button>
          </div>
        </div>

        {/* Online search status/feedback */}
        {onlineSearchMessage && (
          <div className="bg-purple-50 border border-purple-200 p-3 rounded-2xl text-xs text-purple-900 flex items-start justify-between gap-2">
            <span>{onlineSearchMessage}</span>
            <button
              onClick={() => setOnlineSearchMessage(null)}
              className="text-purple-400 hover:text-purple-700"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>

      {/* 4. INTERACTIVE MAP VIEW (Only rendered when in MAP mode to keep screen completely uncluttered) */}
      {viewMode === 'MAP' && (
        <div
          ref={mapContainerRef}
          className="h-80 sm:h-96 w-full rounded-3xl overflow-hidden border border-slate-200 shadow-sm relative z-0 animate-fadeIn"
        >
          <MapContainer
            center={[mapCurrentCenter.lat, mapCurrentCenter.lng]}
            zoom={13}
            scrollWheelZoom={true}
            style={{ height: '100%', width: '100%' }}
          >
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />

            <MapController
              flyTarget={flyTarget}
              onMapCenterChange={handleMapCenterChange}
            />

            {/* User GPS Marker */}
            {userLocation.lat && userLocation.lng && (
              <Marker
                position={[userLocation.lat, userLocation.lng]}
                icon={createUserDivIcon()}
              >
                <Popup>
                  <div className="p-1 text-center font-sans text-xs">
                    <strong className="text-blue-700 block">Sua Localização</strong>
                    <span className="text-[10px] text-slate-500">
                      {userLocation.address || 'GPS Sincronizado'}
                    </span>
                  </div>
                </Popup>
              </Marker>
            )}

            {/* Delegacias Markers */}
            {filteredDelegacias.map((center) => (
              <Marker
                key={center.id}
                position={[center.lat, center.lng]}
                icon={createDelegaciaDivIcon(
                  selectedCenter?.id === center.id,
                  center.isUserCustom
                )}
                eventHandlers={{
                  click: () => setSelectedCenter(center),
                }}
              >
                <Popup>
                  <div className="p-1 space-y-1.5 font-sans text-left max-w-[220px]">
                    <div className="flex items-center gap-1 flex-wrap">
                      <span className="text-[9px] font-black uppercase text-[#701a75] bg-purple-50 px-1.5 py-0.5 rounded border border-purple-200">
                        {center.name.includes('DDM') ? 'DDM Especializada' : 'Delegacia da Mulher'}
                      </span>
                      {center.isOpen24h && (
                        <span className="text-[9px] font-bold text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-200">
                          24h
                        </span>
                      )}
                    </div>
                    <h4 className="font-bold text-xs text-slate-900 leading-tight">
                      {center.name}
                    </h4>
                    <p className="text-[10px] text-slate-600 leading-snug">
                      {center.address}, {center.neighborhood} - {center.city}/{center.state}
                    </p>
                    <div className="pt-1 flex gap-1">
                      <a
                        href={`tel:${center.phone.replace(/\D/g, '')}`}
                        className="bg-[#701a75] text-white font-bold py-1 px-2 rounded-lg text-center text-[10px] flex-1 block"
                      >
                        Ligar
                      </a>
                      <a
                        href={center.mapsUrl || getDirectionsMapUrl(center.lat, center.lng, center.name)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="bg-slate-100 text-slate-700 font-bold py-1 px-2 rounded-lg text-center text-[10px] block border border-slate-200"
                      >
                        Como Chegar
                      </a>
                    </div>
                  </div>
                </Popup>
              </Marker>
            ))}
          </MapContainer>
        </div>
      )}

      {/* 5. NEAREST DELEGACIA HIGHLIGHT (Simple, clean, single-card callout) */}
      {nearestDelegacia && (
        <div className="bg-gradient-to-r from-purple-50 to-pink-50/60 border border-purple-200/80 rounded-2xl p-3 flex items-center justify-between gap-3 shadow-2xs">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-purple-600"></span>
              <span className="text-[10px] font-black uppercase tracking-wider text-[#701a75]">
                Delegacia Mais Próxima de Você
              </span>
            </div>
            <h4 className="text-xs sm:text-sm font-black text-slate-900 truncate mt-0.5">
              {nearestDelegacia.name}
            </h4>
            <p className="text-[11px] text-slate-500 truncate font-medium">
              {nearestDelegacia.address}, {nearestDelegacia.neighborhood} - {nearestDelegacia.city}
            </p>
          </div>

          <div className="flex flex-col items-end shrink-0 gap-1">
            {nearestDelegacia.distance !== undefined && (
              <span className="bg-white text-[#701a75] text-[11px] font-black px-2.5 py-1 rounded-xl border border-purple-200 shadow-2xs">
                {nearestDelegacia.distance < 1
                  ? `${Math.round(nearestDelegacia.distance * 1000)}m`
                  : `${nearestDelegacia.distance.toFixed(1)} km`}
              </span>
            )}
            <button
              onClick={() => handleSelectCenter(nearestDelegacia)}
              className="text-[11px] font-extrabold text-[#701a75] hover:underline"
            >
              Ver no Mapa →
            </button>
          </div>
        </div>
      )}

      {/* Fallback notification when GPS is unavailable */}
      {!hasUserLocation && (
        <div className="bg-amber-50/90 border border-amber-200 rounded-2xl p-3 flex items-start gap-2.5 text-xs text-amber-900 shadow-2xs">
          <Locate className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
          <div className="flex-1 leading-snug space-y-1">
            <p className="font-bold">
              A localização é necessária para encontrar a delegacia mais próxima da sua posição atual.
            </p>
            <p className="text-amber-800 text-[11px]">
              Autorize a localização no navegador ou pesquise pelo nome da sua cidade no campo acima.
            </p>
            <button
              type="button"
              onClick={userLocation.refresh}
              className="bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs px-3 py-1.5 rounded-xl inline-flex items-center gap-1 transition active:scale-95 touch-manipulation mt-0.5"
            >
              <Locate className="w-3.5 h-3.5" />
              <span>Ativar Localização</span>
            </button>
          </div>
        </div>
      )}

      {/* 6. LIST OF DELEGACIAS (Clean, high contrast, airy, no visual noise) */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between text-xs font-bold text-slate-500 px-1 flex-wrap gap-1">
          <span>Unidades Policiais ({filteredDelegacias.length})</span>
          <span className="text-[11px]">
            {hasUserLocation
              ? isRadiusExpanded
                ? `Raio ampliado para ${searchRadiusKm} km`
                : `Ordenadas por proximidade GPS (raio ${searchRadiusKm} km)`
              : 'Diretório oficial de delegacias'}
          </span>
        </div>

        {filteredDelegacias.length === 0 ? (
          <div className="bg-white rounded-3xl p-6 text-center border border-slate-200 text-slate-600 text-xs space-y-3 shadow-xs">
            <AlertCircle className="w-8 h-8 text-amber-500 mx-auto" />
            <div>
              <p className="font-extrabold text-sm text-slate-800">
                Nenhuma delegacia encontrada para &quot;{searchQuery}&quot;
              </p>
              <p className="text-slate-500 text-xs mt-1 max-w-sm mx-auto">
                Você pode buscar agora no banco online de delegacias ou cadastrar a delegacia da sua cidade.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-2 pt-1">
              <button
                onClick={handleSearchOnline}
                disabled={isSearchingOnline}
                className="w-full sm:w-auto bg-[#701a75] hover:bg-[#58135c] text-white font-bold py-2.5 px-4 rounded-2xl flex items-center justify-center gap-1.5 transition active:scale-95 touch-manipulation shadow-xs disabled:opacity-50"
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
                className="w-full sm:w-auto bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold py-2.5 px-4 rounded-2xl border border-slate-200 transition active:scale-95 touch-manipulation"
              >
                + Cadastrar Minha Delegacia
              </button>
            </div>
          </div>
        ) : (
          filteredDelegacias.map((center) => (
            <div
              key={center.id}
              className={`bg-white rounded-3xl p-4 border transition duration-200 shadow-xs space-y-3 ${
                selectedCenter?.id === center.id
                  ? 'border-[#701a75] ring-2 ring-purple-100'
                  : 'border-slate-200/80 hover:border-purple-200'
              }`}
            >
              {/* Card Top Row: Badges & Distance */}
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className="text-[10px] font-black uppercase text-[#701a75] bg-purple-50 px-2 py-0.5 rounded-full border border-purple-200">
                    {center.name.includes('DDM') ? 'DDM Especializada' : 'Delegacia da Mulher'}
                  </span>

                  {center.isOpen24h && (
                    <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200 flex items-center gap-1">
                      <Clock className="w-3 h-3 text-emerald-600" />
                      <span>Plantão 24 Horas</span>
                    </span>
                  )}

                  {center.isUserCustom && (
                    <span className="text-[10px] font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded-full border border-blue-200">
                      Cadastrada por Você
                    </span>
                  )}
                </div>

                {center.distance !== undefined && (
                  <span className="text-xs font-black text-slate-700 bg-slate-100 px-2.5 py-1 rounded-xl shrink-0">
                    {center.distance < 1
                      ? `${Math.round(center.distance * 1000)} m`
                      : `${center.distance.toFixed(1)} km`}
                  </span>
                )}
              </div>

              {/* Card Body: Name & Address */}
              <div className="space-y-1">
                <h3 className="font-extrabold text-sm sm:text-base text-slate-900 leading-snug">
                  {center.name}
                </h3>
                <div className="flex items-start gap-1.5 text-xs text-slate-600">
                  <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
                  <span>
                    {center.address}
                    {center.neighborhood ? `, ${center.neighborhood}` : ''} •{' '}
                    <strong>{center.city}</strong>/{center.state}
                  </span>
                </div>
                {center.notes && (
                  <p className="text-[11px] text-slate-500 italic pt-0.5">{center.notes}</p>
                )}
              </div>

              {/* Card Actions (1-Tap Call & Route) */}
              <div className="flex items-center gap-2 pt-1 border-t border-slate-100">
                {/* 1-Tap Call */}
                <a
                  href={`tel:${center.phone.replace(/\D/g, '')}`}
                  className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2.5 px-3 rounded-2xl text-xs flex items-center justify-center gap-1.5 shadow-2xs transition active:scale-95 touch-manipulation min-h-[44px]"
                >
                  <Phone className="w-4 h-4 shrink-0" />
                  <span className="truncate">Ligar {center.phone}</span>
                </a>

                {/* 1-Tap Como Chegar (Google Maps) */}
                <a
                  href={center.mapsUrl || getDirectionsMapUrl(center.lat, center.lng, center.name)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold py-2.5 px-3 rounded-2xl text-xs flex items-center justify-center gap-1.5 border border-slate-200 transition active:scale-95 touch-manipulation min-h-[44px] shrink-0"
                  title="Abrir rota no aplicativo de mapas (Google Maps)"
                >
                  <Navigation className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                  <span>Como Chegar</span>
                </a>

                {/* Copy address */}
                <button
                  onClick={() => handleCopyAddress(center)}
                  className="p-2.5 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-2xl border border-slate-200 transition active:scale-95 touch-manipulation min-w-[44px] min-h-[44px] flex items-center justify-center shrink-0"
                  title="Copiar endereço completo"
                >
                  {copiedId === center.id ? (
                    <Check className="w-4 h-4 text-emerald-600" />
                  ) : (
                    <Copy className="w-4 h-4" />
                  )}
                </button>

                {/* Remove if custom */}
                {center.isUserCustom && (
                  <button
                    onClick={() => handleDeleteCustom(center.id, center.name)}
                    className="p-2.5 text-rose-500 hover:text-rose-700 hover:bg-rose-50 rounded-2xl border border-rose-200 transition active:scale-95 touch-manipulation min-w-[44px] min-h-[44px] flex items-center justify-center shrink-0"
                    title="Excluir delegacia personalizada"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      {/* 7. ADD CUSTOM DELEGACIA MODAL */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 animate-fadeIn">
          <div className="bg-white rounded-3xl max-w-md w-full p-5 sm:p-6 shadow-2xl border border-slate-200 space-y-4 max-h-[90dvh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-purple-100 text-[#701a75] flex items-center justify-center font-bold">
                  <Building2 className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-extrabold text-sm sm:text-base text-slate-900">
                    Cadastrar Delegacia
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    Adicione a DEAM da sua cidade para acesso rápido
                  </p>
                </div>
              </div>

              <button
                onClick={() => setShowAddModal(false)}
                className="p-1.5 text-slate-400 hover:text-slate-600 rounded-xl transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveCustomCenter} className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-slate-700 block mb-1">
                  Nome da Delegacia *
                </label>
                <input
                  type="text"
                  required
                  value={newCenterName}
                  onChange={(e) => setNewCenterName(e.target.value)}
                  placeholder="Ex: Delegacia da Mulher de Piracicaba"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-slate-900 focus:outline-none focus:border-[#701a75]"
                />
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div className="col-span-2">
                  <label className="font-bold text-slate-700 block mb-1">Cidade *</label>
                  <input
                    type="text"
                    required
                    value={newCenterCity}
                    onChange={(e) => setNewCenterCity(e.target.value)}
                    placeholder="Ex: Piracicaba"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-slate-900 focus:outline-none focus:border-[#701a75]"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Estado (UF)</label>
                  <input
                    type="text"
                    maxLength={2}
                    value={newCenterState}
                    onChange={(e) => setNewCenterState(e.target.value.toUpperCase())}
                    placeholder="SP"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-slate-900 uppercase font-bold text-center focus:outline-none focus:border-[#701a75]"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">
                  Endereço Completo
                </label>
                <input
                  type="text"
                  value={newCenterAddress}
                  onChange={(e) => setNewCenterAddress(e.target.value)}
                  placeholder="Ex: Av. Independência, 1200 - Centro"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-slate-900 focus:outline-none focus:border-[#701a75]"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Telefone</label>
                  <input
                    type="tel"
                    value={newCenterPhone}
                    onChange={(e) => setNewCenterPhone(e.target.value)}
                    placeholder="(19) 3433-0000"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-slate-900 focus:outline-none focus:border-[#701a75]"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Horário</label>
                  <input
                    type="text"
                    value={newCenterHours}
                    onChange={(e) => setNewCenterHours(e.target.value)}
                    placeholder="24 Horas"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-slate-900 focus:outline-none focus:border-[#701a75]"
                  />
                </div>
              </div>

              <div className="pt-2 flex gap-2">
                <button
                  type="submit"
                  disabled={isSavingCustom}
                  className="flex-1 bg-[#701a75] hover:bg-[#58135c] text-white font-bold py-3 px-4 rounded-2xl transition active:scale-95 touch-manipulation flex items-center justify-center gap-2 min-h-[44px]"
                >
                  {isSavingCustom ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <span>Salvar Delegacia</span>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold py-3 px-4 rounded-2xl transition touch-manipulation min-h-[44px]"
                >
                  Cancelar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
