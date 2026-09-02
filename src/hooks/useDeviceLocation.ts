import { useState, useEffect } from 'react';

export interface LocationState {
  lat: number | null;
  lng: number | null;
  accuracy: number | null;
  address: string | null;
  error: string | null;
  loading: boolean;
}

export function useDeviceLocation() {
  const [location, setLocation] = useState<LocationState>({
    lat: -23.55052,
    lng: -46.633308, // Default safe center (São Paulo) if GPS is pending
    accuracy: 15,
    address: 'Localizando...',
    error: null,
    loading: true,
  });

  const requestLocation = () => {
    if (!navigator.geolocation) {
      setLocation((prev) => ({
        ...prev,
        error: 'Geolocalização não suportada no navegador/dispositivo.',
        loading: false,
      }));
      return;
    }

    setLocation((prev) => ({ ...prev, loading: true }));

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude, longitude, accuracy } = pos.coords;
        let detectedAddress = `${latitude.toFixed(5)}, ${longitude.toFixed(5)}`;
        
        try {
          // Reverse geocoding with OpenStreetMap Nominatim with fast timeout
          const controller = new AbortController();
          const timeoutId = setTimeout(() => controller.abort(), 3500);
          const response = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}&zoom=18&addressdetails=1`,
            { signal: controller.signal, headers: { 'User-Agent': 'SOSMulher/1.0' } }
          );
          clearTimeout(timeoutId);
          if (response.ok) {
            const data = await response.json();
            if (data && data.display_name) {
              const road = data.address?.road || '';
              const suburb = data.address?.suburb || data.address?.neighbourhood || '';
              const city = data.address?.city || data.address?.town || '';
              if (road || suburb) {
                detectedAddress = `${road ? road + ', ' : ''}${suburb ? suburb + ' - ' : ''}${city}`;
              } else {
                detectedAddress = data.display_name.split(',').slice(0, 3).join(',');
              }
            }
          }
        } catch {
          // Fallback to coordinates
        }

        setLocation({
          lat: latitude,
          lng: longitude,
          accuracy: Math.round(accuracy),
          address: detectedAddress,
          error: null,
          loading: false,
        });
      },
      (err) => {
        setLocation((prev) => ({
          ...prev,
          error: err.message || 'Permissão de localização negada.',
          address: 'GPS desativado (usando padrão)',
          loading: false,
        }));
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 30000,
      }
    );
  };

  useEffect(() => {
    requestLocation();
    
    // Setup continuous watcher
    let watchId: number | null = null;
    if (navigator.geolocation) {
      watchId = navigator.geolocation.watchPosition(
        (pos) => {
          setLocation((prev) => ({
            ...prev,
            lat: pos.coords.latitude,
            lng: pos.coords.longitude,
            accuracy: Math.round(pos.coords.accuracy),
            loading: false,
          }));
        },
        () => {},
        { enableHighAccuracy: true, timeout: 15000, maximumAge: 10000 }
      );
    }

    return () => {
      if (watchId !== null && navigator.geolocation) {
        navigator.geolocation.clearWatch(watchId);
      }
    };
  }, []);

  return { ...location, refresh: requestLocation };
}
