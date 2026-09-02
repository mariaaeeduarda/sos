import React, { useState, useMemo } from 'react';
import { SupportCenter, ServiceCategory } from '../types';
import { SUPPORT_CENTERS_DATA } from '../data/supportData';
import { useDeviceLocation } from '../hooks/useDeviceLocation';
import {
  MapPin,
  Search,
  Phone,
  Navigation,
  Shield,
  HeartHandshake,
  Building2,
  Filter,
  ExternalLink,
  Clock
} from 'lucide-react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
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

export const SupportLocator: React.FC = () => {
  const userLocation = useDeviceLocation();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('TODAS');
  const [selectedCenter, setSelectedCenter] = useState<SupportCenter | null>(null);

  const filteredCenters = useMemo(() => {
    return SUPPORT_CENTERS_DATA.filter((center) => {
      const matchesCat =
        selectedCategory === 'TODAS' || center.category === selectedCategory;
      const query = searchQuery.toLowerCase();
      const matchesQuery =
        !searchQuery ||
        center.name.toLowerCase().includes(query) ||
        center.city.toLowerCase().includes(query) ||
        center.address.toLowerCase().includes(query) ||
        center.neighborhood.toLowerCase().includes(query);
      return matchesCat && matchesQuery;
    }).map((c) => {
      const distance =
        userLocation.lat && userLocation.lng
          ? getDistanceKm(userLocation.lat, userLocation.lng, c.lat, c.lng)
          : null;
      return { ...c, distance };
    }).sort((a, b) => {
      if (a.distance === null) return 0;
      if (b.distance === null) return 0;
      return a.distance - b.distance;
    });
  }, [searchQuery, selectedCategory, userLocation.lat, userLocation.lng]);

  const mapCenter: [number, number] = [
    userLocation.lat || -23.5505,
    userLocation.lng || -46.6333,
  ];

  return (
    <div className="space-y-4">
      {/* Header */}
      <div>
        <h2 className="text-xl font-black text-slate-900 flex items-center gap-2">
          <MapPin className="w-6 h-6 text-[#701a75]" />
          <span>Rede de Apoio & Delegacias</span>
        </h2>
        <p className="text-xs text-slate-500 mt-0.5">
          Delegacias da Mulher (DEAM), Centros de Referência (CRAM) e Hospitais.
        </p>
      </div>

      {/* Search & Filter */}
      <div className="space-y-2">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Buscar por cidade, bairro ou nome..."
            className="w-full bg-white border border-slate-200 rounded-2xl pl-10 pr-4 py-2.5 text-xs focus:outline-none focus:border-[#701a75] shadow-xs"
          />
        </div>

        {/* Category Filter Pills */}
        <div className="flex gap-1.5 overflow-x-auto pb-1 no-scrollbar text-xs">
          {[
            { id: 'TODAS', label: 'Todos' },
            { id: 'DEAM', label: 'Delegacias (DEAM)' },
            { id: 'CRAM', label: 'Centros CRAM' },
            { id: 'HOSPITAL', label: 'Hospitais' },
            { id: 'DEFENSORIA', label: 'Defensoria' },
          ].map((cat) => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              className={`px-3 py-1.5 rounded-full font-bold whitespace-nowrap transition text-[11px] ${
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

      {/* Interactive Map */}
      <div className="h-56 w-full rounded-3xl overflow-hidden border border-slate-200 shadow-sm relative z-0">
        <MapContainer
          center={mapCenter}
          zoom={12}
          scrollWheelZoom={false}
          style={{ height: '100%', width: '100%' }}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />

          {/* Support Centers Markers */}
          {filteredCenters.map((center) => (
            <Marker
              key={center.id}
              position={[center.lat, center.lng]}
              eventHandlers={{
                click: () => setSelectedCenter(center),
              }}
            >
              <Popup>
                <div className="text-xs space-y-1">
                  <div className="font-bold text-[#701a75]">{center.name}</div>
                  <div>{center.address}</div>
                  <div className="font-semibold text-emerald-700">{center.hours}</div>
                  <a
                    href={`tel:${center.phone.replace(/\D/g, '')}`}
                    className="text-pink-600 font-bold block pt-1"
                  >
                    Ligar: {center.phone}
                  </a>
                </div>
              </Popup>
            </Marker>
          ))}
        </MapContainer>
      </div>

      {/* Centers Cards List */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between text-xs font-bold text-slate-500 px-1">
          <span>Locais encontrados ({filteredCenters.length})</span>
          <span>Mais próximos de você</span>
        </div>

        {filteredCenters.map((center) => (
          <div
            key={center.id}
            className="bg-white rounded-3xl p-4 border border-slate-200/80 shadow-xs space-y-2.5 hover:border-pink-200 transition"
          >
            <div className="flex items-start justify-between">
              <div>
                <span className="text-[10px] font-extrabold text-[#701a75] bg-purple-50 px-2.5 py-0.5 rounded-full border border-purple-100 uppercase tracking-wider">
                  {center.category === 'DEAM'
                    ? 'Delegacia da Mulher'
                    : center.category === 'CRAM'
                    ? 'Centro de Referência'
                    : center.category}
                </span>
                <h4 className="font-extrabold text-xs text-slate-900 mt-1.5">
                  {center.name}
                </h4>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  {center.address}, {center.neighborhood} - {center.city}/{center.state}
                </p>
              </div>

              {center.distance !== null && center.distance !== undefined && (
                <span className="text-xs font-black text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-xl whitespace-nowrap">
                  {center.distance < 1
                    ? `${Math.round(center.distance * 1000)}m`
                    : `${center.distance.toFixed(1)} km`}
                </span>
              )}
            </div>

            <div className="flex items-center gap-2 text-[11px] text-slate-600 bg-slate-50 p-2 rounded-xl">
              <Clock className="w-3.5 h-3.5 text-[#701a75] shrink-0" />
              <span>{center.hours}</span>
            </div>

            <div className="grid grid-cols-2 gap-2 pt-1">
              <a
                href={`tel:${center.phone.replace(/\D/g, '')}`}
                className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2.5 px-3 rounded-2xl text-xs flex items-center justify-center gap-1.5 shadow-xs transition"
              >
                <Phone className="w-3.5 h-3.5" />
                <span>Ligar Agora</span>
              </a>

              <a
                href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                  `${center.name} ${center.address}`
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold py-2.5 px-3 rounded-2xl text-xs flex items-center justify-center gap-1.5 border border-slate-200 transition"
              >
                <Navigation className="w-3.5 h-3.5 text-[#701a75]" />
                <span>Traçar Rota</span>
              </a>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
