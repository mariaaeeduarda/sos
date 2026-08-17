import { useState, useEffect } from 'react';

export interface DeviceBatteryState {
  level: number; // 0 to 100
  isCharging: boolean;
  isSupported: boolean;
}

export function useDeviceBattery(): DeviceBatteryState {
  const [batteryState, setBatteryState] = useState<DeviceBatteryState>(() => {
    try {
      const saved = localStorage.getItem('sos_device_battery_cache');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (typeof parsed.level === 'number') return parsed;
      }
    } catch {}
    return {
      level: 85,
      isCharging: false,
      isSupported: false,
    };
  });

  useEffect(() => {
    let batteryInstance: any = null;

    const updateBattery = (battery: any) => {
      const level = Math.round(battery.level * 100);
      const isCharging = Boolean(battery.charging);
      const newState: DeviceBatteryState = {
        level,
        isCharging,
        isSupported: true,
      };
      setBatteryState(newState);
      try {
        localStorage.setItem('sos_device_battery_cache', JSON.stringify(newState));
      } catch {}
    };

    if (typeof navigator !== 'undefined' && 'getBattery' in navigator) {
      (navigator as any)
        .getBattery()
        .then((battery: any) => {
          batteryInstance = battery;
          updateBattery(battery);

          battery.addEventListener('levelchange', () => updateBattery(battery));
          battery.addEventListener('chargingchange', () => updateBattery(battery));
        })
        .catch(() => {
          // If permission denied or restricted
        });
    }

    return () => {
      if (batteryInstance) {
        try {
          batteryInstance.removeEventListener('levelchange', () => {});
          batteryInstance.removeEventListener('chargingchange', () => {});
        } catch {}
      }
    };
  }, []);

  return batteryState;
}
