import { useState, useEffect, useRef, useCallback } from 'react';

export interface LocationData {
  lat: number;
  lng: number;
  accuracy: number;
  address?: string;
  shortAddress?: string;
  road?: string;
  neighborhood?: string;
  city?: string;
  state?: string;
  lastUpdated?: string;
  isLive?: boolean;
}

const LOCAL_STORAGE_GPS_KEY = 'sos_saved_gps_location';
const LOCAL_STORAGE_PERMISSION_KEY = 'sos_location_permission_granted';

// Initial placeholder while GPS satellite/wifi locks in
const INITIAL_LOCATING_PLACEHOLDER: LocationData = {
  lat: -19.8758, // Default Brazilian coordinate centroid (Nova Serrana / MG region)
  lng: -44.9839,
  accuracy: 15,
  address: 'Detectando localização GPS em tempo real...',
  shortAddress: 'Localizando...',
  road: '',
  neighborhood: '',
  city: 'Buscando GPS...',
  state: 'BR',
  lastUpdated: 'Atualizando...',
  isLive: false,
};

export function useDeviceLocation() {
  const [location, setLocation] = useState<LocationData>(() => {
    try {
      const saved = localStorage.getItem(LOCAL_STORAGE_GPS_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        // Discard any old hardcoded dummy São Paulo location
        const isOldDummy =
          Math.abs(parsed.lat - (-23.55052)) < 0.001 &&
          Math.abs(parsed.lng - (-46.633308)) < 0.001;

        if (parsed && typeof parsed.lat === 'number' && typeof parsed.lng === 'number' && !isOldDummy) {
          return parsed;
        }
      }
    } catch {
      // ignore
    }
    return INITIAL_LOCATING_PLACEHOLDER;
  });

  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [isPermissionGranted, setIsPermissionGranted] = useState<boolean>(() => {
    try {
      return localStorage.getItem(LOCAL_STORAGE_PERMISSION_KEY) === 'true';
    } catch {
      return false;
    }
  });

  const watchIdRef = useRef<number | null>(null);
  const isFetchingRef = useRef<boolean>(false);

  // Helper to reverse geocode coordinates into Brazilian street address
  const resolveAddress = useCallback(async (lat: number, lng: number): Promise<{
    full: string;
    short: string;
    road?: string;
    neighborhood?: string;
    city?: string;
    state?: string;
  }> => {
    try {
      const res = await fetch(`/api/geocode?lat=${lat}&lng=${lng}`);
      if (res.ok) {
        const data = await res.json();
        if (data && (data.short_name || data.display_name)) {
          return {
            full: data.display_name,
            short: data.short_name || data.display_name.split(',')[0],
            road: data.road,
            neighborhood: data.neighborhood,
            city: data.city,
            state: data.state,
          };
        }
      }
    } catch {
      // fallback to direct Nominatim request
    }

    try {
      const directRes = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&zoom=18&addressdetails=1`,
        {
          headers: {
            'Accept-Language': 'pt-BR,pt;q=0.9',
          }
        }
      );
      if (directRes.ok) {
        const directData = await directRes.json();
        const addr = directData.address || {};
        const road = addr.road || addr.pedestrian || addr.street || addr.footway || addr.residential || addr.avenue || '';
        const number = addr.house_number ? `, ${addr.house_number}` : '';
        const neighborhood = addr.neighbourhood || addr.suburb || addr.quarter || addr.city_district || addr.residential || '';
        const city = addr.city || addr.town || addr.municipality || addr.village || addr.hamlet || addr.county || addr.state_district || '';
        const state = addr.state_code || (addr.state ? addr.state.substring(0, 2).toUpperCase() : '');

        let short = '';
        if (road && neighborhood) {
          short = `${road}${number} - ${neighborhood}`;
        } else if (road && city) {
          short = `${road}${number}, ${city}`;
        } else if (road) {
          short = `${road}${number}`;
        } else if (neighborhood && city) {
          short = `${neighborhood}, ${city} - ${state}`;
        } else if (city) {
          short = `${city}${state ? ` - ${state}` : ''}`;
        } else {
          short = directData.display_name?.split(',')[0] || `GPS: ${lat.toFixed(4)}, ${lng.toFixed(4)}`;
        }

        return {
          full: directData.display_name || short,
          short,
          road: `${road}${number}`.trim(),
          neighborhood,
          city,
          state,
        };
      }
    } catch {
      // ignore
    }

    return {
      full: `Coordenadas GPS: ${lat.toFixed(5)}, ${lng.toFixed(5)}`,
      short: `GPS: ${lat.toFixed(4)}, ${lng.toFixed(4)}`,
    };
  }, []);

  // Save location to state and localStorage
  const updateLocationData = useCallback((loc: LocationData) => {
    setLocation(loc);
    try {
      localStorage.setItem(LOCAL_STORAGE_GPS_KEY, JSON.stringify(loc));
      localStorage.setItem(LOCAL_STORAGE_PERMISSION_KEY, 'true');
    } catch {
      // ignore
    }
  }, []);

  // Fast IP Location fallback as instant approximation
  const tryFastIpLocation = useCallback(async () => {
    try {
      const res = await fetch('/api/ip-location');
      if (res.ok) {
        const ipData = await res.json();
        if (ipData && ipData.lat && ipData.lng) {
          setLocation((prev) => {
            // Only use IP if we don't already have live GPS
            if (prev.isLive) return prev;
            return {
              lat: Number(ipData.lat),
              lng: Number(ipData.lng),
              accuracy: 1000,
              address: `${ipData.city || 'Sua Cidade'}${ipData.state ? ` - ${ipData.state}` : ''}`,
              shortAddress: `${ipData.city || 'Sua Cidade'}, ${ipData.state || 'BR'}`,
              city: ipData.city || '',
              state: ipData.state || '',
              lastUpdated: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
              isLive: true,
            };
          });
        }
      }
    } catch {
      // ignore
    }
  }, []);

  // Request & Fetch real GPS location
  const fetchLocation = useCallback(async (isManualRefresh = false) => {
    if (!('geolocation' in navigator)) {
      setError('Geolocalização não suportada neste dispositivo.');
      return;
    }

    if (isFetchingRef.current && !isManualRefresh) return;
    isFetchingRef.current = true;
    setIsLoading(true);
    setError(null);

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        isFetchingRef.current = false;
        setIsLoading(false);
        setIsPermissionGranted(true);

        const lat = pos.coords.latitude;
        const lng = pos.coords.longitude;
        const accuracy = Math.round(pos.coords.accuracy || 8);
        const timeStr = new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });

        const addressInfo = await resolveAddress(lat, lng);

        const newLocData: LocationData = {
          lat,
          lng,
          accuracy,
          address: addressInfo.full,
          shortAddress: addressInfo.short,
          road: addressInfo.road,
          neighborhood: addressInfo.neighborhood,
          city: addressInfo.city,
          state: addressInfo.state,
          lastUpdated: timeStr,
          isLive: true,
        };

        updateLocationData(newLocData);
      },
      (err) => {
        isFetchingRef.current = false;
        setIsLoading(false);
        if (err.code === err.PERMISSION_DENIED) {
          setError('Permissão de GPS negada. Ative a localização nas configurações do navegador para obter o endereço exato.');
          tryFastIpLocation();
        } else {
          setError('Sinal de GPS em calibração. Tentando novamente...');
          tryFastIpLocation();
        }
      },
      {
        enableHighAccuracy: true,
        timeout: 15000,
        maximumAge: isManualRefresh ? 0 : 5000,
      }
    );
  }, [resolveAddress, updateLocationData, tryFastIpLocation]);

  // Request permission explicitly
  const grantPermissionAndLocate = useCallback(async () => {
    try {
      localStorage.setItem(LOCAL_STORAGE_PERMISSION_KEY, 'true');
    } catch {
      // ignore
    }
    setIsPermissionGranted(true);
    await fetchLocation(true);
  }, [fetchLocation]);

  // Check permission state silently, request real GPS immediately on mount, and start background watcher
  useEffect(() => {
    let isMounted = true;

    // Immediately trigger location request on mount
    fetchLocation(false);

    // Set up smooth watchPosition to follow real-time movement
    if (navigator.geolocation && navigator.geolocation.watchPosition) {
      try {
        watchIdRef.current = navigator.geolocation.watchPosition(
          async (pos) => {
            if (!isMounted) return;
            const lat = pos.coords.latitude;
            const lng = pos.coords.longitude;
            const accuracy = Math.round(pos.coords.accuracy || 6);
            const timeStr = new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });

            setIsPermissionGranted(true);

            setLocation((prev) => {
              // If coordinate moved significantly, re-geocode
              const hasMovedSignificantly =
                Math.abs(prev.lat - lat) > 0.0003 || Math.abs(prev.lng - lng) > 0.0003;

              if (hasMovedSignificantly) {
                resolveAddress(lat, lng).then((addr) => {
                  if (!isMounted) return;
                  const freshLoc: LocationData = {
                    lat,
                    lng,
                    accuracy,
                    address: addr.full,
                    shortAddress: addr.short,
                    road: addr.road,
                    neighborhood: addr.neighborhood,
                    city: addr.city,
                    state: addr.state,
                    lastUpdated: timeStr,
                    isLive: true,
                  };
                  updateLocationData(freshLoc);
                });
              }

              const updated: LocationData = {
                ...prev,
                lat,
                lng,
                accuracy,
                lastUpdated: timeStr,
                isLive: true,
              };
              try {
                localStorage.setItem(LOCAL_STORAGE_GPS_KEY, JSON.stringify(updated));
              } catch {}
              return updated;
            });
          },
          (err) => {
            console.warn('Geolocation watch notice:', err?.message);
          },
          {
            enableHighAccuracy: true,
            maximumAge: 10000,
            timeout: 20000,
          }
        );
      } catch {
        // ignore
      }
    }

    return () => {
      isMounted = false;
      if (watchIdRef.current !== null && navigator.geolocation) {
        navigator.geolocation.clearWatch(watchIdRef.current);
      }
    };
  }, [fetchLocation, resolveAddress, updateLocationData]);

  return {
    location,
    isLoading,
    error,
    isPermissionGranted,
    grantPermissionAndLocate,
    refreshLocation: () => fetchLocation(true),
  };
}
