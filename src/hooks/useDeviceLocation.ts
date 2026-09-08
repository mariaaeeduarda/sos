import { useState, useEffect, useRef, useCallback } from 'react';
import { detectStateBoPortal } from '../data/onlineBoData';

export interface LocationState {
  lat: number | null;
  lng: number | null;
  accuracy: number | null;
  address: string | null;
  street: string | null;
  number: string | null;
  neighborhood: string | null;
  city: string | null;
  state: string | null;
  postcode: string | null;
  fullAddress: string | null;
  error: string | null;
  loading: boolean;
  isHighAccuracy: boolean;
  lastUpdated: string | null;
  refresh: () => void;
}

interface ReverseGeocodeResult {
  address: string;
  street: string;
  number: string;
  neighborhood: string;
  city: string;
  state: string;
  postcode: string;
  fullAddress: string;
}

// Helper to reverse geocode coordinates to exact Brazilian address
async function reverseGeocodeCoords(lat: number, lng: number): Promise<ReverseGeocodeResult | null> {
  // 1. Try OpenStreetMap Nominatim with zoom 18 and address details
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 4000);
    const response = await fetch(
      `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lng}&zoom=18&addressdetails=1`,
      {
        signal: controller.signal,
        headers: {
          'Accept-Language': 'pt-BR,pt;q=0.9,en;q=0.8',
          'User-Agent': 'SOSMulherGPS/1.0',
        },
      }
    );
    clearTimeout(timeoutId);

    if (response.ok) {
      const data = await response.json();
      if (data && data.address) {
        const addr = data.address;
        const street =
          addr.road ||
          addr.street ||
          addr.pedestrian ||
          addr.avenue ||
          addr.residential ||
          addr.path ||
          addr.footway ||
          '';
        const number = addr.house_number || '';
        const neighborhood =
          addr.suburb ||
          addr.neighbourhood ||
          addr.quarter ||
          addr.city_district ||
          addr.residential ||
          '';
        const city =
          addr.city ||
          addr.town ||
          addr.municipality ||
          addr.village ||
          addr.county ||
          '';
        const state = addr['ISO3166-2-lvl4']?.replace('BR-', '') || addr.state || '';
        const postcode = addr.postcode || '';

        // Build formatted addresses
        const streetPart = street ? `${street}${number ? `, nº ${number}` : ''}` : '';
        const areaPart = `${neighborhood ? `${neighborhood}, ` : ''}${city}${state ? ` - ${state}` : ''}`;
        const shortAddr = streetPart
          ? `${streetPart}${neighborhood ? ` - ${neighborhood}` : city ? ` - ${city}` : ''}`
          : areaPart || data.display_name?.split(',').slice(0, 3).join(',') || '';

        const fullAddr = [
          streetPart,
          neighborhood,
          city ? `${city}${state ? ` - ${state}` : ''}` : '',
          postcode ? `CEP: ${postcode}` : '',
        ]
          .filter(Boolean)
          .join(', ');

        return {
          address: shortAddr || fullAddr || `${lat.toFixed(5)}, ${lng.toFixed(5)}`,
          street,
          number,
          neighborhood,
          city,
          state,
          postcode,
          fullAddress: fullAddr || shortAddr || `${lat.toFixed(5)}, ${lng.toFixed(5)}`,
        };
      }
    }
  } catch (err) {
    // Nominatim failed or timed out, try BigDataCloud fallback below
  }

  // 2. Fallback to BigDataCloud client reverse geocode API (Free, fast client-side)
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 3500);
    const response = await fetch(
      `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lng}&localityLanguage=pt`,
      { signal: controller.signal }
    );
    clearTimeout(timeoutId);

    if (response.ok) {
      const bdcData = await response.json();
      if (bdcData) {
        const city = bdcData.city || bdcData.locality || '';
        const state = bdcData.principalSubdivisionCode?.replace('BR-', '') || bdcData.principalSubdivision || '';
        const neighborhood = bdcData.locality || '';

        const fullAddr = `${neighborhood ? `${neighborhood}, ` : ''}${city}${state ? ` - ${state}` : ''}`;
        return {
          address: fullAddr || `${lat.toFixed(5)}, ${lng.toFixed(5)}`,
          street: '',
          number: '',
          neighborhood,
          city,
          state,
          postcode: bdcData.postcode || '',
          fullAddress: fullAddr || `${lat.toFixed(5)}, ${lng.toFixed(5)}`,
        };
      }
    }
  } catch {
    // Fallback to pure coordinates
  }

  return null;
}

const STORAGE_LOCATION_KEY = 'sos_last_device_location';

export function useDeviceLocation() {
  // Try to load cached location for instant render
  const initialData = (() => {
    try {
      const saved = localStorage.getItem(STORAGE_LOCATION_KEY);
      if (saved) {
        return JSON.parse(saved);
      }
    } catch {}
    return null;
  })();

  const [location, setLocation] = useState<LocationState>({
    lat: initialData?.lat ?? -23.55052,
    lng: initialData?.lng ?? -46.633308,
    accuracy: initialData?.accuracy ?? 10,
    address: initialData?.address ?? 'Obtendo GPS exato...',
    street: initialData?.street ?? null,
    number: initialData?.number ?? null,
    neighborhood: initialData?.neighborhood ?? null,
    city: initialData?.city ?? null,
    state: initialData?.state ?? null,
    postcode: initialData?.postcode ?? null,
    fullAddress: initialData?.fullAddress ?? null,
    error: null,
    loading: true,
    isHighAccuracy: true,
    lastUpdated: initialData?.lastUpdated ?? null,
    refresh: () => {},
  });

  const lastGeocodedCoords = useRef<{ lat: number; lng: number } | null>(
    initialData?.lat && initialData?.lng ? { lat: initialData.lat, lng: initialData.lng } : null
  );

  const updateLocationWithGeocoding = useCallback(
    async (latitude: number, longitude: number, accuracy: number) => {
      const nowTime = new Date().toLocaleTimeString('pt-BR', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      });

      // Immediately infer state from coordinates even before reverse geocoding returns
      const instantState = detectStateBoPortal({ lat: latitude, lng: longitude, ignoreSaved: true });

      // Quick update of coordinates and accuracy
      setLocation((prev) => ({
        ...prev,
        lat: latitude,
        lng: longitude,
        state: prev.state || instantState.portal.uf,
        accuracy: Math.round(accuracy),
        error: null,
        loading: false,
        isHighAccuracy: accuracy <= 25,
        lastUpdated: nowTime,
      }));

      // Check if we need to reverse geocode (if distance > 20m or first time)
      const last = lastGeocodedCoords.current;
      const shouldGeocode =
        !last ||
        Math.abs(last.lat - latitude) > 0.0002 ||
        Math.abs(last.lng - longitude) > 0.0002;

      if (shouldGeocode) {
        lastGeocodedCoords.current = { lat: latitude, lng: longitude };
        const geoResult = await reverseGeocodeCoords(latitude, longitude);

        if (geoResult) {
          setLocation((prev) => {
            const updated = {
              ...prev,
              lat: latitude,
              lng: longitude,
              accuracy: Math.round(accuracy),
              address: geoResult.address,
              street: geoResult.street,
              number: geoResult.number,
              neighborhood: geoResult.neighborhood,
              city: geoResult.city,
              state: geoResult.state,
              postcode: geoResult.postcode,
              fullAddress: geoResult.fullAddress,
              error: null,
              loading: false,
              isHighAccuracy: accuracy <= 25,
              lastUpdated: nowTime,
            };

            // Save to localStorage for instant load next time
            try {
              localStorage.setItem(STORAGE_LOCATION_KEY, JSON.stringify(updated));
            } catch {}

            return updated;
          });
        } else {
          // Fallback to coordinates format
          const coordAddr = `Coordenadas: ${latitude.toFixed(5)}, ${longitude.toFixed(5)}`;
          setLocation((prev) => ({
            ...prev,
            address: prev.street ? prev.address : coordAddr,
            fullAddress: prev.fullAddress || coordAddr,
            loading: false,
            lastUpdated: nowTime,
          }));
        }
      }
    },
    []
  );

  const requestLocation = useCallback(() => {
    if (!navigator.geolocation) {
      setLocation((prev) => ({
        ...prev,
        error: 'Geolocalização não suportada no navegador/dispositivo.',
        loading: false,
      }));
      return;
    }

    setLocation((prev) => ({ ...prev, loading: true, error: null }));

    // 1. Fast immediate attempt (cached / Wi-Fi / cell tower) for instant sub-second response
    navigator.geolocation.getCurrentPosition(
      (fastPos) => {
        const { latitude, longitude, accuracy } = fastPos.coords;
        updateLocationWithGeocoding(latitude, longitude, accuracy);
      },
      () => {},
      { enableHighAccuracy: false, timeout: 3000, maximumAge: 120000 }
    );

    // 2. High accuracy satellite request to refine exact street coordinates
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude, accuracy } = pos.coords;
        updateLocationWithGeocoding(latitude, longitude, accuracy);
      },
      (err) => {
        // If high accuracy times out (e.g. indoors on mobile), retry with standard accuracy
        if (err.code === err.TIMEOUT) {
          navigator.geolocation.getCurrentPosition(
            (fallbackPos) => {
              const { latitude, longitude, accuracy } = fallbackPos.coords;
              updateLocationWithGeocoding(latitude, longitude, accuracy);
            },
            (fallbackErr) => {
              setLocation((prev) => ({
                ...prev,
                error: fallbackErr.message || 'Não foi possível obter a localização do GPS.',
                loading: false,
              }));
            },
            { enableHighAccuracy: false, timeout: 8000, maximumAge: 10000 }
          );
        } else {
          setLocation((prev) => ({
            ...prev,
            error: err.message || 'Permissão de localização negada.',
            loading: false,
          }));
        }
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 0, // Force fresh satellite reading instead of cached position
      }
    );
  }, [updateLocationWithGeocoding]);

  useEffect(() => {
    requestLocation();

    // Setup active continuous watcher for live GPS accuracy
    let watchId: number | null = null;
    if (navigator.geolocation) {
      watchId = navigator.geolocation.watchPosition(
        (pos) => {
          const { latitude, longitude, accuracy } = pos.coords;
          updateLocationWithGeocoding(latitude, longitude, accuracy);
        },
        () => {},
        {
          enableHighAccuracy: true,
          timeout: 15000,
          maximumAge: 5000,
        }
      );
    }

    return () => {
      if (watchId !== null && navigator.geolocation) {
        navigator.geolocation.clearWatch(watchId);
      }
    };
  }, [requestLocation, updateLocationWithGeocoding]);

  return { ...location, refresh: requestLocation };
}
