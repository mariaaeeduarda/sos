import { SupportCenter } from '../types';
import { SUPPORT_CENTERS_DATA } from '../data/supportData';

const CUSTOM_CENTERS_STORAGE_KEY = 'sos_mulher_custom_deams_v1';

export function normalizeSearchText(text: string): string {
  return (text || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();
}

/**
 * Gets all user-added or saved centers from localStorage.
 */
export function getSavedCustomCenters(): SupportCenter[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(CUSTOM_CENTERS_STORAGE_KEY);
    if (!raw) return [];
    return JSON.parse(raw);
  } catch (err) {
    console.error('Erro ao ler delegacias personalizadas:', err);
    return [];
  }
}

/**
 * Saves a new custom delegacia or support center into localStorage.
 */
export function saveCustomCenter(newCenter: Omit<SupportCenter, 'id'>): SupportCenter {
  const customList = getSavedCustomCenters();
  const created: SupportCenter = {
    ...newCenter,
    id: `custom-deam-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
    isUserCustom: true,
  };

  const updated = [created, ...customList];
  if (typeof window !== 'undefined') {
    try {
      localStorage.setItem(CUSTOM_CENTERS_STORAGE_KEY, JSON.stringify(updated));
    } catch (err) {
      console.error('Erro ao salvar delegacia personalizada:', err);
    }
  }

  return created;
}

/**
 * Removes a custom delegacia by ID.
 */
export function removeCustomCenter(id: string): void {
  const customList = getSavedCustomCenters();
  const filtered = customList.filter((c) => c.id !== id);
  if (typeof window !== 'undefined') {
    try {
      localStorage.setItem(CUSTOM_CENTERS_STORAGE_KEY, JSON.stringify(filtered));
    } catch (err) {
      console.error('Erro ao remover delegacia personalizada:', err);
    }
  }
}

/**
 * Returns merged built-in centers + custom user centers.
 */
export function getAllSupportCenters(): SupportCenter[] {
  const custom = getSavedCustomCenters();
  // Ensure no duplicate IDs
  const customIds = new Set(custom.map((c) => c.id));
  const base = SUPPORT_CENTERS_DATA.filter((c) => !customIds.has(c.id));
  return [...custom, ...base];
}

/**
 * Queries OpenStreetMap Nominatim for DEAMs / Delegacias in a specific city or municipality.
 */
export async function searchOnlineDeamByCity(cityOrQuery: string): Promise<SupportCenter[]> {
  const trimmed = cityOrQuery.trim();
  if (!trimmed || trimmed.length < 2) return [];

  const queryVariants = [
    `Delegacia de Defesa da Mulher ${trimmed}`,
    `Delegacia da Mulher ${trimmed}`,
    `DEAM ${trimmed}`,
    `Delegacia de Policia ${trimmed}`,
  ];

  const results: SupportCenter[] = [];
  const seenCoords = new Set<string>();

  for (const query of queryVariants) {
    try {
      const url = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(
        query
      )}&countrycodes=br&addressdetails=1&limit=4`;

      const res = await fetch(url, {
        headers: {
          'User-Agent': 'SOSMulherProtecao/1.0',
          'Accept-Language': 'pt-BR,pt;q=0.9',
        },
      });

      if (!res.ok) continue;

      const data = await res.json();
      if (!Array.isArray(data)) continue;

      for (const item of data) {
        const lat = parseFloat(item.lat);
        const lng = parseFloat(item.lon);
        const coordKey = `${lat.toFixed(3)},${lng.toFixed(3)}`;

        if (seenCoords.has(coordKey)) continue;
        seenCoords.add(coordKey);

        const addr = item.address || {};
        const road = addr.road || addr.pedestrian || addr.street || '';
        const houseNumber = addr.house_number ? `, ${addr.house_number}` : '';
        const suburb = addr.suburb || addr.neighbourhood || addr.city_district || '';
        const detectedCity = addr.city || addr.town || addr.municipality || addr.village || trimmed;
        const detectedState = (addr.state || 'BR')
          .replace('São Paulo', 'SP')
          .replace('Rio de Janeiro', 'RJ')
          .replace('Minas Gerais', 'MG')
          .replace('Paraná', 'PR')
          .replace('Rio Grande do Sul', 'RS')
          .replace('Santa Catarina', 'SC')
          .replace('Bahia', 'BA')
          .replace('Pernambuco', 'PE')
          .replace('Ceará', 'CE')
          .replace('Goiás', 'GO')
          .replace('Distrito Federal', 'DF');

        const isDeam =
          /mulher|deam|ddm|atendimento.*mulher/i.test(item.name || '') ||
          /mulher|deam|ddm/i.test(item.display_name || '') ||
          /mulher/i.test(query);

        const cleanName =
          item.name && item.name.length > 3
            ? item.name
            : isDeam
            ? `Delegacia de Atendimento à Mulher (${detectedCity})`
            : `Delegacia de Polícia Civil (${detectedCity})`;

        results.push({
          id: `osm-${item.osm_id || item.place_id || Math.random()}`,
          name: cleanName,
          category: isDeam ? 'DEAM' : 'POLICIA',
          address: road ? `${road}${houseNumber}` : item.display_name.split(',').slice(0, 2).join(','),
          neighborhood: suburb || 'Centro / Região',
          city: detectedCity,
          state: detectedState.length <= 3 ? detectedState : detectedState.substring(0, 2).toUpperCase(),
          phone: '(Consulte ou ligue 190 / 180)',
          hours: 'Plantão Permanente / 24h',
          isOpen24h: true,
          lat,
          lng,
          onlineSource: 'OpenStreetMap',
          notes: 'Unidade localizada online via OpenStreetMap. Em caso de urgência imediata, contate também 190 ou 180.',
        });
      }

      if (results.length >= 3) break;
    } catch (err) {
      console.warn('Erro ao consultar Nominatim:', err);
    }
  }

  return results;
}

/**
 * Haversine formula to calculate real geographical distance in Kilometers between two coordinates.
 */
export function getDistanceKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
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

/**
 * Formats a distance in kilometers into a human-friendly string (e.g. "450 m" or "3.2 km").
 */
export function formatDistance(distanceKm: number): string {
  if (typeof distanceKm !== 'number' || isNaN(distanceKm)) return '';
  if (distanceKm < 1) {
    return `${Math.max(10, Math.round(distanceKm * 1000))} m`;
  }
  return `${distanceKm.toFixed(1).replace('.', ',')} km`;
}

/**
 * Generates an official navigation link for Google Maps / native device navigation ("Como Chegar").
 */
export function getDirectionsMapUrl(lat: number, lng: number, name?: string): string {
  if (!lat || !lng) return 'https://maps.google.com';
  const query = name ? `${lat},${lng} (${encodeURIComponent(name)})` : `${lat},${lng}`;
  return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(`${lat},${lng}`)}`;
}

export interface NearbyDelegaciasResult {
  units: (SupportCenter & {
    distanceKm: number;
    formattedDistance: string;
    isDeamSpecialized: boolean;
    mapsUrl: string;
  })[];
  radiusUsedKm: number;
  expandedFromInitial: boolean;
  totalFound: number;
}

/**
 * Performs a geographical radius-based search for verified women's support centers and DEAMs.
 * 1. Checks units within 50 km radius.
 * 2. If no units found, gradually expands to 100 km, 150 km, etc.
 * 3. Sorts strictly by shortest distance first.
 * 4. Categorizes clearly (DEAM vs general civil police unit).
 */
export function findNearbyDelegacias(
  lat?: number | null,
  lng?: number | null,
  options?: {
    initialRadiusKm?: number;
    maxExpandRadiusKm?: number;
    requireDeamOnly?: boolean;
    searchTerm?: string;
  }
): NearbyDelegaciasResult {
  const initialRadius = options?.initialRadiusKm ?? 50;
  const maxExpand = options?.maxExpandRadiusKm ?? 250;
  const allCenters = getAllSupportCenters();

  // If no coordinates are available, return safe fallback (empty or filtered by search)
  if (typeof lat !== 'number' || typeof lng !== 'number' || isNaN(lat) || isNaN(lng)) {
    return {
      units: [],
      radiusUsedKm: initialRadius,
      expandedFromInitial: false,
      totalFound: 0,
    };
  }

  // Filter out any purely online placeholder
  const validCenters = allCenters.filter(
    (c) => c.id !== 'deam-online-nacional' && typeof c.lat === 'number' && typeof c.lng === 'number'
  );

  // Compute distance for all units
  const withDistance = validCenters.map((center) => {
    const dist = getDistanceKm(lat, lng, center.lat, center.lng);
    const isDeam = center.category === 'DEAM';
    return {
      ...center,
      distanceKm: dist,
      formattedDistance: formatDistance(dist),
      isDeamSpecialized: isDeam,
      mapsUrl: getDirectionsMapUrl(center.lat, center.lng, center.name),
    };
  });

  // Apply optional search filter (city, name, neighborhood)
  let baseCandidates = withDistance;
  if (options?.searchTerm && options.searchTerm.trim().length > 1) {
    const query = normalizeSearchText(options.searchTerm);
    baseCandidates = baseCandidates.filter(
      (c) =>
        normalizeSearchText(c.name).includes(query) ||
        normalizeSearchText(c.city).includes(query) ||
        normalizeSearchText(c.neighborhood || '').includes(query) ||
        normalizeSearchText(c.address).includes(query)
    );
  }

  if (options?.requireDeamOnly) {
    baseCandidates = baseCandidates.filter((c) => c.isDeamSpecialized);
  }

  // Sort ascending by distance
  baseCandidates.sort((a, b) => a.distanceKm - b.distanceKm);

  // Radius filtering with gradual expansion if needed
  let radiusUsed = initialRadius;
  let expanded = false;
  let filtered = baseCandidates.filter((c) => c.distanceKm <= radiusUsed);

  // If no units in initial radius (e.g. remote area) and no manual text search was applied,
  // expand gradually (50km -> 100km -> 150km -> 250km)
  if (filtered.length === 0 && !options?.searchTerm) {
    const tiers = [75, 100, 150, 200, maxExpand];
    for (const tier of tiers) {
      const candidatesInTier = baseCandidates.filter((c) => c.distanceKm <= tier);
      if (candidatesInTier.length > 0) {
        radiusUsed = tier;
        expanded = true;
        filtered = candidatesInTier;
        break;
      }
    }
  }

  return {
    units: filtered,
    radiusUsedKm: radiusUsed,
    expandedFromInitial: expanded,
    totalFound: filtered.length,
  };
}

/**
 * Automatically computes the single nearest DEAM (Delegacia da Mulher) to the user's current GPS location.
 * Requires ZERO manual searching or typing from a user in danger.
 */
export function getNearestDelegacia(
  lat?: number | null,
  lng?: number | null
): (SupportCenter & { distanceKm?: number; formattedDistance?: string; mapsUrl?: string }) | null {
  const allCenters = getAllSupportCenters();
  const delegacias = allCenters.filter((c) => c.category === 'DEAM' && c.id !== 'deam-online-nacional');
  const fallback = delegacias.length > 0 ? delegacias[0] : allCenters[0] || null;

  if (!fallback) return null;
  if (typeof lat !== 'number' || typeof lng !== 'number' || isNaN(lat) || isNaN(lng)) {
    return {
      ...fallback,
      mapsUrl: getDirectionsMapUrl(fallback.lat, fallback.lng, fallback.name),
    };
  }

  let closest = fallback;
  let minDistance = Infinity;

  for (const center of delegacias) {
    const dist = getDistanceKm(lat, lng, center.lat, center.lng);
    if (dist < minDistance) {
      minDistance = dist;
      closest = center;
    }
  }

  return {
    ...closest,
    distanceKm: minDistance,
    formattedDistance: formatDistance(minDistance),
    mapsUrl: getDirectionsMapUrl(closest.lat, closest.lng, closest.name),
  };
}
