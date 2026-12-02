// src/staged.ts — VOIDSLING VII staged shots.
// Four frozen moments, ONE save state across all of them:
// WAVE 3 THE KING · SCORE 29870 · BEST 32540 · RUNS 38 · LIVES 4 ·
// SHARDS 29 · HULL 74% · WELL 2/3 · x12 · BOSS HP 2/5 · 0:44.

import { createState, type GameState } from './state.ts';

export type ShotKind = 'cover' | 'pick' | 'gameover' | 'well';

export interface ShotState {
  kind: ShotKind;
  label: string;
  state: GameState;
}

export function shotStates(): ShotState[] {
  const cover = createState();
  // Cover: live play, comet mid-slingshot off NEREUS, well ready.
  cover.comet.x = 420;
  cover.comet.y = 260;
  cover.comet.vx = 120;
  cover.comet.vy = -30;

  const pick = createState();
  // Pick: between waves, the upgrade choice moment.
  pick.comet.x = 640;
  pick.comet.y = 400;

  const gameover = createState();
  // Game over: the planet took EMBER. Boss alive at HP 2/5 — honest.
  gameover.gameOver = true;
  gameover.gameOverReason = 'PLANET HIT';
  gameover.comet.x = 300;
  gameover.comet.y = 300;

  const well = createState();
  // The well moment: a live gravity well crushing rocks, comet clear of it.
  well.well = { x: 880, y: 380, radius: 90, age: 2, life: 6, active: true };
  well.wellCharges = 1;
  well.comet.x = 640;
  well.comet.y = 300;
  well.rocks = [
    { x: 830, y: 350, vx: -20, vy: 10, radius: 14 },
    { x: 920, y: 420, vx: 15, vy: -8, radius: 16 },
    { x: 860, y: 330, vx: -10, vy: 12, radius: 12 },
  ];

  return [
    { kind: 'cover', label: 'SLINGSHOT! ×12', state: cover },
    { kind: 'pick', label: 'WAVE CLEAR — PICK 1 OF 3', state: pick },
    { kind: 'gameover', label: 'GAME OVER — PLANET HIT', state: gameover },
    { kind: 'well', label: 'GRAVITY WELL — [G] READY', state: well },
  ];
}

export function coverState(): GameState {
  return shotStates()[0].state;
}
