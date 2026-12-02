// src/waves.ts — VOIDSLING VII wave ladder.
// Nine named waves, each with a readable pattern that escalates.

import { WAVE_NAMES } from './config.ts';

export interface Wave {
  index: number;
  name: string;
  shardRate: number;
  rockRate: number;
  flareRate: number;
  bossWave: boolean;
  blurb: string;
}

export function makeWaves(): Wave[] {
  return WAVE_NAMES.map((name, i) => {
    const index = i + 1;
    const bossWave = name === 'THE KING' || name === 'THE KING RETURNS';
    return {
      index,
      name,
      shardRate: 1 + i * 0.35,
      rockRate: 0.4 + i * 0.45,
      flareRate: index >= 6 ? 0.5 + (index - 6) * 0.4 : 0,
      bossWave,
      blurb:
        name === 'DRIFT'
          ? 'Shards drift slow, rocks are rare.'
          : name === 'SHOWER'
            ? 'A rain of shards.'
            : name === 'THE KING'
              ? 'THE VOID KING wakes in the trench.'
              : name === 'CROSSWIND'
                ? 'Solar wind pushes the comet sideways.'
                : name === 'ROCK STORM'
                  ? 'Rocks pour down in thick bands.'
                  : name === 'FLARE RUN'
                    ? 'Flares sweep the field — keep moving.'
                    : name === 'STARFALL'
                      ? 'Shards and rocks fall together, fast.'
                      : name === 'THE KING RETURNS'
                        ? 'The King returns, faster and hungrier.'
                        : 'Final wave. Dawn breaks over the trench.',
    };
  });
}

export function waveByIndex(index: number): Wave {
  const waves = makeWaves();
  const clamped = Math.max(1, Math.min(9, index));
  return waves[clamped - 1];
}
