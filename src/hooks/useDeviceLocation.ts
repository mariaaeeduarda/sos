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

const DEFAULT_FALLBACK_LOCATION: LocationData = {
  lat: -23.55052,
  lng: -46.633308,
  accuracy: 8,
  address: 'Av. Paulista, Bela Vista, São Paulo - SP',
  shortAddress: 'Av. Paulista - Bela Vista, SP',
  road: 'Av. Paulista',
  neighborhood: 'Bela Vista',
  city: 'São Paulo',
  state: 'SP',
  lastUpdated: 'Recente',
  isLive: true,
};

export function useDeviceLocation() {
  const [location, setLocation] = useState<LocationData>(() => {
    try {
      const saved = localStorage.getItem(LOCAL_STORAGE_GPS_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && typeof parsed.lat === 'number' && typeof parsed.lng === 'number') {
          return parsed;
        }
      }
    } catch {
      // ignore
    }
    return DEFAULT_FALLBACK_LOCATION;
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
      // fallback to OSM Nominatim
    }

    try {
      const directRes = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&zoom=18&addressdetails=1`
      );
      if (directRes.ok) {
        const directData = await directRes.json();
        const addr = directData.address || {};
        const road = addr.road || addr.street || '';
        const number = addr.house_number ? `, ${addr.house_number}` : '';
        const neighborhood = addr.neighbourhood || addr.suburb || addr.quarter || '';
        const city = addr.city || addr.town || addr.municipality || 'São Paulo';
        const state = addr.state_code || (addr.state ? addr.state.substring(0, 2).toUpperCase() : 'SP');

        let short = '';
        if (road && neighborhood) {
          short = `${road}${number} - ${neighborhood}`;
        } else if (road) {
          short = `${road}${number}, ${city}`;
        } else {
          short = `${city} - ${state}`;
        }

        return {
          full: directData.display_name,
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
      full: `Coordenadas: ${lat.toFixed(5)}, ${lng.toFixed(5)}`,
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
        const accuracy = Math.round(pos.coords.accuracy || 6);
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
          setError('Permissão de GPS bloqueada nas configurações do navegador.');
        } else {
          setError('Sinal de GPS fraco. Usando última localização salva com segurança.');
        }
      },
      {
        enableHighAccuracy: true,
        timeout: 12000,
        maximumAge: isManualRefresh ? 0 : 60000, // Reuse cached position within 1 min to prevent repeating prompts
      }
    );
  }, [resolveAddress, updateLocationData]);

  // Request permission explicitly (called once by user or automatically if already approved)
  const grantPermissionAndLocate = useCallback(async () => {
    try {
      localStorage.setItem(LOCAL_STORAGE_PERMISSION_KEY, 'true');
    } catch {
      // ignore
    }
    setIsPermissionGranted(true);
    await fetchLocation(true);
  }, [fetchLocation]);

  // Check permission state silently and start single background watcher
  useEffect(() => {
    let isMounted = true;

    // Check if permission was already granted in browser or in localStorage
    if ('permissions' in navigator && navigator.permissions?.query) {
      navigator.permissions
        .query({ name: 'geolocation' as PermissionName })
        .then((permissionStatus) => {
          if (!isMounted) return;

          if (permissionStatus.state === 'granted') {
            setIsPermissionGranted(true);
            try {
              localStorage.setItem(LOCAL_STORAGE_PERMISSION_KEY, 'true');
            } catch {}
            fetchLocation(false);
          } else if (permissionStatus.state === 'prompt') {
            const alreadyAccepted = localStorage.getItem(LOCAL_STORAGE_PERMISSION_KEY) === 'true';
            if (alreadyAccepted) {
              fetchLocation(false);
            }
          }

          permissionStatus.onchange = () => {
            if (!isMounted) return;
            if (permissionStatus.state === 'granted') {
              setIsPermissionGranted(true);
              try {
                localStorage.setItem(LOCAL_STORAGE_PERMISSION_KEY, 'true');
              } catch {}
              fetchLocation(false);
            }
          };
        })
        .catch(() => {
          // Fallback check
          const alreadyAccepted = localStorage.getItem(LOCAL_STORAGE_PERMISSION_KEY) === 'true';
          if (alreadyAccepted) {
            fetchLocation(false);
          }
        });
    } else {
      const alreadyAccepted = localStorage.getItem(LOCAL_STORAGE_PERMISSION_KEY) === 'true';
      if (alreadyAccepted) {
        fetchLocation(false);
      }
    }

    // Set up smooth watchPosition to follow movement without re-requesting permissions
    if (navigator.geolocation && navigator.geolocation.watchPosition) {
      try {
        watchIdRef.current = navigator.geolocation.watchPosition(
          (pos) => {
            if (!isMounted) return;
            const lat = pos.coords.latitude;
            const lng = pos.coords.longitude;
            const accuracy = Math.round(pos.coords.accuracy || 6);
            const timeStr = new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });

            setLocation((prev) => {
              if (prev && Math.abs(prev.lat - lat) < 0.00008 && Math.abs(prev.lng - lng) < 0.00008) {
                return { ...prev, accuracy, lastUpdated: timeStr, isLive: true };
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
          () => {
            // silent watch error handler
          },
          {
            enableHighAccuracy: true,
            maximumAge: 30000,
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
  }, [fetchLocation]);

  return {
    location,
    isLoading,
    error,
    isPermissionGranted,
    grantPermissionAndLocate,
    refreshLocation: () => fetchLocation(true),
  };
}
