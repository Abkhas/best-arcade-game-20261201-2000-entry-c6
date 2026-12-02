// src/state.ts — VOIDSLING VII game state.
// One save state, shared by the dossier and all four screenshots.
// The second interlock is the GRAVITY WELL: a hazard YOU drop.
// It pulls shards and rocks toward it (harvest + crush), but it also
// pulls the comet — touch its core and you are SWALLOWED.

import {
  SAVE_STATE,
  SCORE_BREAKDOWN,
  HULL_MAX,
  WELL_MAX_CHARGES,
  WELL_COST_SHARDS,
  WELL_DURATION_SECONDS,
  WELL_CRUSH_SCORE,
} from './config.ts';
import { makePlanets, type Planet } from './planets.ts';
import { makeBoss, type Boss } from './boss.ts';

export interface Vec {
  x: number;
  y: number;
}

export interface TrailPoint {
  x: number;
  y: number;
  age: number;
}

export interface Shard {
  x: number;
  y: number;
  pulse: number;
  value: number;
}

export interface Rock {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
}

export interface Well {
  x: number;
  y: number;
  radius: number;
  age: number;
  life: number;
  active: boolean;
}

export interface Comet {
  x: number;
  y: number;
  vx: number;
  vy: number;
  trail: TrailPoint[];
  hull: number;
}

export interface LedgerEntry {
  label: string;
  value: number;
}

export interface GameState {
  wave: number;
  waveName: string;
  score: number;
  best: number;
  runs: number;
  lives: number;
  shards: number;
  hull: number;
  wellCharges: number;
  wellMax: number;
  multiplier: number;
  bossHp: number;
  bossHpMax: number;
  timerSeconds: number;
  timerText: string;
  boss: Boss;
  planets: Planet[];
  comet: Comet;
  shardsOnField: Shard[];
  rocks: Rock[];
  well: Well;
  gameOver: boolean;
  gameOverReason: string;
  bossSlain: boolean;
  wellFlash: number;
  chainTimer: number;
  flaresIncoming: number;
  flareCountdown: number;
  ledger: LedgerEntry[];
}

export function makeLedger(): LedgerEntry[] {
  return SCORE_BREAKDOWN.map((e) => ({ label: e.label, value: e.value }));
}

export function totalLedger(ledger: LedgerEntry[]): number {
  return ledger.reduce((sum, e) => sum + e.value, 0);
}

export function createState(): GameState {
  const s = SAVE_STATE;
  const shardsOnField: Shard[] = [];
  // A fixed, deterministic shard scatter for the frozen cover moment.
  const seedSpots: Array<[number, number]> = [
    [210, 180], [260, 150], [330, 210], [420, 140], [500, 200],
    [760, 160], [840, 210], [920, 150], [1010, 230], [1090, 170],
    [180, 420], [250, 470], [420, 430], [560, 380], [760, 430],
    [880, 470], [1040, 420], [1120, 470], [640, 330], [700, 260],
  ];
  for (let i = 0; i < seedSpots.length; i++) {
    shardsOnField.push({
      x: seedSpots[i][0],
      y: seedSpots[i][1],
      pulse: (i % 5) * 0.4,
      value: 50,
    });
  }
  const rocks: Rock[] = [
    { x: 150, y: 250, vx: 12, vy: 8, radius: 14 },
    { x: 1120, y: 320, vx: -14, vy: 6, radius: 16 },
    { x: 640, y: 640, vx: 8, vy: -10, radius: 12 },
    { x: 420, y: 600, vx: -9, vy: -7, radius: 13 },
  ];
  const comet: Comet = {
    x: 560,
    y: 340,
    vx: 60,
    vy: -40,
    trail: [
      { x: 500, y: 380, age: 0.5 },
      { x: 520, y: 365, age: 0.35 },
      { x: 540, y: 352, age: 0.2 },
    ],
    hull: s.hull,
  };
  return {
    wave: s.wave,
    waveName: s.waveName,
    score: s.score,
    best: s.best,
    runs: s.runs,
    lives: s.lives,
    shards: s.shards,
    hull: s.hull,
    wellCharges: s.wellCharges,
    wellMax: s.wellMax,
    multiplier: s.multiplier,
    bossHp: s.bossHp,
    bossHpMax: s.bossHpMax,
    timerSeconds: s.timerSeconds,
    timerText: s.timerText,
    boss: makeBoss(),
    planets: makePlanets(),
    comet,
    shardsOnField,
    rocks,
    well: { x: 0, y: 0, radius: 0, age: 0, life: WELL_DURATION_SECONDS, active: false },
    gameOver: false,
    gameOverReason: '',
    bossSlain: false,
    wellFlash: 0,
    chainTimer: 0,
    flaresIncoming: 2,
    flareCountdown: 8,
    ledger: makeLedger(),
  };
}

export function addScore(state: GameState, amount: number): void {
  state.score += amount * state.multiplier;
}

export function damageHull(state: GameState, amount: number): void {
  state.hull = Math.max(0, state.hull - amount);
  state.comet.hull = state.hull;
  if (state.hull <= 0 && !state.gameOver) {
    state.gameOver = true;
    state.gameOverReason = 'HULL BREACH';
  }
}

export function dropWell(state: GameState, x: number, y: number): boolean {
  if (state.wellCharges <= 0) return false;
  if (state.shards < WELL_COST_SHARDS) return false;
  if (state.well.active) return false;
  state.wellCharges -= 1;
  state.shards -= WELL_COST_SHARDS;
  state.well = { x, y, radius: 90, age: 0, life: WELL_DURATION_SECONDS, active: true };
  state.wellFlash = 1;
  return true;
}

export function crushRockScore(): number {
  return WELL_CRUSH_SCORE;
}

export const SAVE_STATE_SUMMARY =
  'WAVE 3 THE KING · SCORE 29870 · BEST 32540 · RUNS 38 · LIVES 4 · SHARDS 29 · HULL 74% · WELL 2/3 · x12 · BOSS HP 2/5 · 0:44';

export { HULL_MAX, WELL_MAX_CHARGES };
