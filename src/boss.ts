// src/boss.ts — VOIDSLING VII boss: THE VOID KING.
// A black-hole trench with a glowing rim. State machine:
// PULL (giant gravity well drags you — slingshot to escape) ->
// SPIN (spinning debris ring — dodge) ->
// DEVOUR (drops 12 rocks at once — BURST, WELL, or die).

import { BOSS_HP_MAX, BOSS_VOLLEY_ROCKS } from './config.ts';

export type BossPhase = 'PULL' | 'SPIN' | 'DEVOUR';

export interface Boss {
  name: string;
  phase: BossPhase;
  phaseTimer: number;
  hp: number;
  hpMax: number;
  x: number;
  y: number;
  radius: number;
  volleyRocks: number;
}

export function makeBoss(): Boss {
  return {
    name: 'THE VOID KING',
    phase: 'PULL',
    phaseTimer: 8,
    hp: 2,
    hpMax: BOSS_HP_MAX,
    x: 640,
    y: 110,
    radius: 58,
    volleyRocks: BOSS_VOLLEY_ROCKS,
  };
}

export function nextBossPhase(b: Boss): BossPhase {
  if (b.phase === 'PULL') {
    b.phase = 'SPIN';
    b.phaseTimer = 6;
  } else if (b.phase === 'SPIN') {
    b.phase = 'DEVOUR';
    b.phaseTimer = 5;
  } else {
    b.phase = 'PULL';
    b.phaseTimer = 8;
  }
  return b.phase;
}

export function bossPhaseLabel(b: Boss): string {
  if (b.phase === 'PULL') return 'THE KING PULLS!';
  if (b.phase === 'SPIN') return 'THE KING SPINS!';
  return 'THE KING DEVOURS!';
}
