import type { WeatherType } from '../types/gameTypes';

export interface EnvironmentLightingState {
  hour: number;
  sunElevation: number; // -1..1
  nightFactor: number;  // 0 (day) .. 1 (night)
  skyColor: string;
  fogColor: string;
  sunColor: string;
  sunIntensity: number;
  hemiSky: string;
  hemiGround: string;
  hemiIntensity: number;
  envIntensity: number;
  sunPosition: [number, number, number];
  moonPosition: [number, number, number];
}

export const WEATHER_LABELS: Record<WeatherType, string> = {
  clear: 'Nắng nhẹ',
  cloudy: 'Nhiều mây',
  rain: 'Mưa rào',
};

function lerpColorHex(hexA: string, hexB: string, t: number): string {
  const clampT = Math.max(0, Math.min(1, t));
  const a = parseInt(hexA.slice(1), 16);
  const b = parseInt(hexB.slice(1), 16);
  const r = Math.round(((a >> 16) & 255) * (1 - clampT) + ((b >> 16) & 255) * clampT);
  const g = Math.round(((a >> 8) & 255) * (1 - clampT) + ((b >> 8) & 255) * clampT);
  const bl = Math.round((a & 255) * (1 - clampT) + (b & 255) * clampT);
  return `#${((1 << 24) + (r << 16) + (g << 8) + bl).toString(16).slice(1)}`;
}

/**
 * Pure lighting, sky, sun/moon arc, and weather atmosphere calculator.
 * Preserves the tuned V2 daylight baseline around 09:30–15:30.
 */
export function computeEnvironmentLighting(
  gameTimeMinutes: number,
  weather: WeatherType,
): EnvironmentLightingState {
  const wrapped = ((gameTimeMinutes % 1440) + 1440) % 1440;
  const hour = wrapped / 60;

  // Sun rises at 06:00, peaks at 12:00, sets at 18:00
  const sunAngle = ((hour - 6) / 12) * Math.PI;
  const sunElevation = Math.sin(sunAngle);
  const nightFactor =
    sunElevation >= 0.25
      ? 0
      : sunElevation <= -0.15
        ? 1
        : (0.25 - sunElevation) / 0.4;

  const isDawnDusk = Math.abs(sunElevation) < 0.28;
  const duskWeight = isDawnDusk ? 1 - Math.abs(sunElevation) / 0.28 : 0;

  const baseDaySky = '#9db9d1';
  const duskSky = '#d79e7c';
  const nightSky = '#142038';
  let skyColor = lerpColorHex(baseDaySky, nightSky, nightFactor);
  if (duskWeight > 0) {
    skyColor = lerpColorHex(skyColor, duskSky, duskWeight * 0.45);
  }

  let fogColor = lerpColorHex('#b2cadf', '#1c2a44', nightFactor);
  if (weather === 'cloudy') {
    skyColor = lerpColorHex(skyColor, '#8296a8', 0.48);
    fogColor = lerpColorHex(fogColor, '#90a3b4', 0.5);
  } else if (weather === 'rain') {
    skyColor = lerpColorHex(skyColor, '#4e6378', 0.65);
    fogColor = lerpColorHex(fogColor, '#5a6e82', 0.68);
  }

  const weatherDim = weather === 'rain' ? 0.58 : weather === 'cloudy' ? 0.78 : 1;
  const sunIntensity = Math.max(0.28, (2.05 * (1 - nightFactor * 0.84)) * weatherDim);
  const sunColor = nightFactor > 0.65 ? '#9ab6e6' : duskWeight > 0.2 ? '#ffcb98' : '#ffeed4';

  const hemiIntensity = Math.max(0.22, (0.46 * (1 - nightFactor * 0.46)) * (weather === 'rain' ? 0.86 : 1));
  const envIntensity = Math.max(0.16, (0.42 * (1 - nightFactor * 0.62)) * (weather === 'rain' ? 0.78 : 1));

  const arcRadius = 110;
  const sunX = Math.cos(sunAngle) * arcRadius;
  const sunY = Math.max(-25, Math.sin(sunAngle) * arcRadius);
  const sunZ = 52;

  return {
    hour,
    sunElevation,
    nightFactor,
    skyColor,
    fogColor,
    sunColor,
    sunIntensity,
    hemiSky: lerpColorHex('#a9c8e3', '#3b537e', nightFactor),
    hemiGround: lerpColorHex('#3b593c', '#182421', nightFactor),
    hemiIntensity,
    envIntensity,
    sunPosition: [sunX, sunY, sunZ],
    moonPosition: [-sunX, Math.max(-20, -Math.sin(sunAngle) * arcRadius), -48],
  };
}

export function pickNextWeather(current: WeatherType, seedRoll: number): WeatherType {
  const r = Math.max(0, Math.min(0.9999, seedRoll));
  if (current === 'clear') {
    return r < 0.62 ? 'clear' : r < 0.88 ? 'cloudy' : 'rain';
  }
  if (current === 'cloudy') {
    return r < 0.45 ? 'clear' : r < 0.75 ? 'cloudy' : 'rain';
  }
  return r < 0.5 ? 'cloudy' : r < 0.82 ? 'clear' : 'rain';
}
