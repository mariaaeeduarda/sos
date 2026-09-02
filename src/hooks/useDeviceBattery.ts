import { useState, useEffect } from 'react';

export function useDeviceBattery() {
  const [level, setLevel] = useState<number>(85);
  const [charging, setCharging] = useState<boolean>(false);

  useEffect(() => {
    let batteryObj: any = null;

    if ('getBattery' in navigator) {
      (navigator as any).getBattery().then((battery: any) => {
        batteryObj = battery;
        setLevel(Math.round(battery.level * 100));
        setCharging(battery.charging);

        const updateLevel = () => setLevel(Math.round(battery.level * 100));
        const updateCharging = () => setCharging(battery.charging);

        battery.addEventListener('levelchange', updateLevel);
        battery.addEventListener('chargingchange', updateCharging);
      }).catch(() => {
        // Fallback
      });
    }

    return () => {
      if (batteryObj) {
        batteryObj.removeEventListener?.('levelchange', () => {});
        batteryObj.removeEventListener?.('chargingchange', () => {});
      }
    };
  }, []);

  return { level, charging };
}
