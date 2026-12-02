import { PLANET_NAMES } from './config.ts';

/**
 * VOIDSLING VII — deep bioluminescent ocean planets.
 * Jellyfish-like worlds: a translucent bell, a glowing gravity ring,
 * and trailing tentacles. Hues are authored explicitly below to keep
 * the abyssal glow tuning stable.
 */
export interface Planet {
  name: string;
  x: number;
  y: number;
  bellRadius: number;
  ringRadius: number;
  hue: string;
  ringHue: string;
  spin: number;
  tentacles: number;
  glow: string;
}

export function makePlanets(): Planet[] {
  return [
    {
      name: PLANET_NAMES[0],
      x: 300,
      y: 300,
      bellRadius: 64,
      ringRadius: 110,
      hue: '#2ee6c8',
      ringHue: '#6ff2ff',
      spin: 0.4,
      tentacles: 9,
      glow: '#2ee6c8',
    },
    {
      name: PLANET_NAMES[1],
      x: 980,
      y: 280,
      bellRadius: 72,
      ringRadius: 122,
      hue: '#7dff9e',
      ringHue: '#6ff2ff',
      spin: -0.3,
      tentacles: 11,
      glow: '#7dff9e',
    },
    {
      name: PLANET_NAMES[2],
      x: 640,
      y: 520,
      bellRadius: 56,
      ringRadius: 96,
      hue: '#ffd166',
      ringHue: '#6ff2ff',
      spin: 0.5,
      tentacles: 8,
      glow: '#ffd166',
    },
  ];
}
