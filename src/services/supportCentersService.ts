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
  try {
    localStorage.setItem(CUSTOM_CENTERS_STORAGE_KEY, JSON.stringify(updated));
  } catch (err) {
    console.error('Erro ao salvar delegacia personalizada:', err);
  }

  return created;
}

/**
 * Removes a custom delegacia by ID.
 */
export function removeCustomCenter(id: string): void {
  const customList = getSavedCustomCenters();
  const filtered = customList.filter((c) => c.id !== id);
  try {
    localStorage.setItem(CUSTOM_CENTERS_STORAGE_KEY, JSON.stringify(filtered));
  } catch (err) {
    console.error('Erro ao remover delegacia personalizada:', err);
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
 * Automatically computes the nearest DEAM (Delegacia da Mulher) to the user's current GPS location.
 * Requires ZERO manual searching or typing from a user in danger.
 */
export function getNearestDelegacia(
  lat?: number | null,
  lng?: number | null
): (SupportCenter & { distanceKm?: number }) | null {
  const allCenters = getAllSupportCenters();
  const delegacias = allCenters.filter((c) => c.category === 'DEAM' && c.id !== 'deam-online-nacional');
  const fallback = delegacias.length > 0 ? delegacias[0] : allCenters[0] || null;

  if (!fallback) return null;
  if (typeof lat !== 'number' || typeof lng !== 'number' || isNaN(lat) || isNaN(lng)) {
    return fallback;
  }

  const getDistanceKm = (lat1: number, lon1: number, lat2: number, lon2: number) => {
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
  };

  let closest = fallback;
  let minDistance = Infinity;

  for (const center of delegacias) {
    const dist = getDistanceKm(lat, lng, center.lat, center.lng);
    if (dist < minDistance) {
      minDistance = dist;
      closest = center;
    }
  }

  return { ...closest, distanceKm: minDistance };
}
