import { useEffect, useState } from 'react';

// Live weather at "base camp" (Chennai) from Open-Meteo: free, no key, called from the visitor's browser.
export type Weather = { temp: number; code: number };
const KEY = 'rp-weather';
const URL = 'https://api.open-meteo.com/v1/forecast?latitude=13.08&longitude=80.27&current=temperature_2m,weather_code&timezone=Asia%2FKolkata';

let pending: Promise<Weather | null> | null = null;

export function getWeather(): Promise<Weather | null> {
  try {
    const c = JSON.parse(sessionStorage.getItem(KEY) || 'null');
    if (c && Date.now() - c.at < 20 * 60e3) return Promise.resolve(c.w);
  } catch { /* ignore */ }
  pending ??= fetch(URL)
    .then((r) => (r.ok ? r.json() : null))
    .then((j) => {
      if (!j?.current) return null;
      const w = { temp: Math.round(j.current.temperature_2m), code: j.current.weather_code as number };
      sessionStorage.setItem(KEY, JSON.stringify({ at: Date.now(), w }));
      return w;
    })
    .catch(() => null);
  return pending;
}

export function describe(code: number) {
  if (code === 0) return 'clear';
  if (code <= 3) return 'partly cloudy';
  if (code <= 48) return 'foggy';
  if (code <= 67 || (code >= 80 && code <= 82)) return 'rainy';
  if (code <= 77 || code === 85 || code === 86) return 'snowing (in Chennai?!)';
  return 'stormy';
}

export function joke(temp: number) {
  if (temp >= 30) return 'Not exactly mountain weather.';
  if (temp >= 24) return 'Warm for a climber.';
  if (temp >= 15) return 'Almost jacket weather.';
  return 'Finally, mountain weather.';
}

export function useWeather() {
  const [w, setW] = useState<Weather | null>(null);
  useEffect(() => { let live = true; getWeather().then((x) => live && setW(x)); return () => { live = false; }; }, []);
  return w;
}
