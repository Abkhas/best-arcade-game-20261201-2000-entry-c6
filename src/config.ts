// src/config.ts — VOIDSLING VII global configuration
// Single source of truth for palette, typography, layout, save state, and tuning.

export const PALETTE = {
  bgDeep: '#01161c',
  bgMid: '#03222b',
  glowCyan: '#6ff2ff',
  glowTeal: '#2ee6c8',
  glowGreen: '#7dff9e',
  glowAmber: '#ffd166',
  white: '#eafffb',
  danger: '#ff5d73',
  dim: '#5b8a94',
};

export const FONTS = {
  display: 'Georgia, serif',
  hud: 'Verdana, sans-serif',
};

export const VIEW = {
  w: 1280,
  h: 720,
};

export const SAVE_STATE = {
  wave: 3,
  waveName: 'THE KING',
  score: 29870,
  best: 32540,
  runs: 38,
  lives: 4,
  shards: 29,
  hull: 74,
  wellCharges: 2,
  wellMax: 3,
  multiplier: 12,
  bossHp: 2,
  bossHpMax: 5,
  timerSeconds: 44,
  timerText: '0:44',
};

export const SCORE_BREAKDOWN = [
  { label: 'SLINGSHOT CHAIN', value: 10400 },
  { label: 'STAR SHARDS', value: 6900 },
  { label: 'WELL CRUSHES', value: 4800 },
  { label: 'WAVE CLEARS', value: 3100 },
  { label: 'BOSS DAMAGE', value: 2450 },
  { label: 'FLARE DODGES', value: 1520 },
  { label: 'ORBIT HARVESTS', value: 700 },
];

export const WAVE_NAMES = [
  'DRIFT',
  'SHOWER',
  'THE KING',
  'CROSSWIND',
  'ROCK STORM',
  'FLARE RUN',
  'STARFALL',
  'THE KING RETURNS',
  'DAWN',
];

export const COVER_RULE =
  "SLINGSHOT THE PLANETS — THE CLOSER, THE FASTER. EAT THE SHARDS. DON'T TOUCH THE DARK.";

export const MAX_MULTIPLIER = 16;
export const HULL_MAX = 100;
export const WELL_MAX_CHARGES = 3;
export const WELL_COST_SHARDS = 5;
export const WELL_DURATION_SECONDS = 6;
export const WELL_CRUSH_SCORE = 200;
export const BURST_SHARD_COST = 10;
export const BURST_CLEAR_RADIUS = 210;
export const ORBIT_LOCK_SHARD_COST = 5;
export const BOSS_HP_MAX = 5;
export const BOSS_VOLLEY_ROCKS = 12;

export const PLANET_NAMES = ['NEREUS', 'THALASSA', 'PELAGIA'];
