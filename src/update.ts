// src/update.ts — VOIDSLING VII game update.
// Slingshot gravity, the GRAVITY WELL pull/crush, shard harvest,
// rock collisions, boss phases, flares, wave timer, multiplier decay.
// One rule learned in ten seconds, spent a hundred rounds mastering.

import {
  MAX_MULTIPLIER,
  WELL_CRUSH_SCORE,
  BURST_SHARD_COST,
  BURST_CLEAR_RADIUS,
  ORBIT_LOCK_SHARD_COST,
} from './config.ts';
import { addScore, damageHull, dropWell, crushRockScore, type GameState } from './state.ts';
import { nextBossPhase } from './boss.ts';
import { consumePress, type Input } from './input.ts';

const GRAVITY_STRENGTH = 26000;
const THRUST = 320;
const DRAG = 0.995;
const COMET_RADIUS = 10;

function dist(ax: number, ay: number, bx: number, by: number): number {
  return Math.hypot(ax - bx, ay - by);
}

export function update(state: GameState, input: Input, dt: number): void {
  if (state.gameOver) {
    if (consumePress(input, 'restart')) {
      state.gameOver = false;
      state.gameOverReason = '';
      state.hull = 74;
      state.comet.hull = 74;
      state.comet.x = 560;
      state.comet.y = 340;
      state.comet.vx = 60;
      state.comet.vy = -40;
      state.multiplier = 1;
    }
    return;
  }

  const c = state.comet;

  // Steering answers in the same frame.
  if (input.left) c.vx -= THRUST * dt;
  if (input.right) c.vx += THRUST * dt;
  if (input.up) c.vy -= THRUST * dt;
  if (input.down) c.vy += THRUST * dt;

  // Planet gravity: the closer the pass, the faster the slingshot.
  let closestPass = Infinity;
  for (const p of state.planets) {
    const d = dist(c.x, c.y, p.x, p.y);
    const ringD = Math.abs(d - p.ringRadius);
    if (ringD < closestPass) closestPass = ringD;
    if (d < p.bellRadius + COMET_RADIUS) {
      state.gameOver = true;
      state.gameOverReason = 'PLANET HIT';
      return;
    }
    const pull = GRAVITY_STRENGTH / Math.max(60, d * d);
    c.vx += ((p.x - c.x) / d) * pull * dt * 10;
    c.vy += ((p.y - c.y) / d) * pull * dt * 10;
  }

  // Close pass charges the multiplier and restores a well charge.
  if (closestPass < 26) {
    state.chainTimer = 2.5;
    if (state.multiplier < MAX_MULTIPLIER) state.multiplier += 1;
    if (state.wellCharges < state.wellMax && Math.random() < dt * 0.5) {
      state.wellCharges += 1;
    }
  } else {
    state.chainTimer -= dt;
    if (state.chainTimer <= 0 && state.multiplier > 1) {
      state.multiplier = Math.max(1, state.multiplier - 1);
      state.chainTimer = 1;
    }
  }

  // Boss gravity: the trench pulls everything toward it.
  const bd = dist(c.x, c.y, state.boss.x, state.boss.y);
  if (bd < 260) {
    const bpull = 9000 / Math.max(60, bd * bd);
    c.vx += ((state.boss.x - c.x) / bd) * bpull * dt * 10;
    c.vy += ((state.boss.y - c.y) / bd) * bpull * dt * 10;
    if (bd < state.boss.radius + COMET_RADIUS) {
      state.gameOver = true;
      state.gameOverReason = 'DEVOURED';
      return;
    }
  }

  // Boss phase clock.
  state.boss.phaseTimer -= dt;
  if (state.boss.phaseTimer <= 0) nextBossPhase(state.boss);

  // [G] drop a gravity well at the comet's nose.
  if (consumePress(input, 'well')) {
    const nx = c.x + (c.vx * 0.4 || 40);
    const ny = c.y + (c.vy * 0.4 || 0);
    dropWell(state, nx, ny);
  }

  // [B] BURST: spend 10 shards, clear rocks in radius.
  if (consumePress(input, 'burst') && state.shards >= BURST_SHARD_COST) {
    state.shards -= BURST_SHARD_COST;
    state.rocks = state.rocks.filter((r) => {
      if (dist(r.x, r.y, c.x, c.y) < BURST_CLEAR_RADIUS) {
        addScore(state, 100);
        return false;
      }
      return true;
    });
  }

  // [O] ORBIT LOCK: spend 5 shards, lock an orbit and harvest next wave.
  if (consumePress(input, 'orbitLock') && state.shards >= ORBIT_LOCK_SHARD_COST) {
    state.shards -= ORBIT_LOCK_SHARD_COST;
    addScore(state, 250);
  }

  // The gravity well: pulls shards, rocks, and the comet itself.
  const w = state.well;
  if (w.active) {
    w.age += dt;
    if (w.age >= w.life) {
      w.active = false;
      w.radius = 0;
    } else {
      const pull = 420;
      for (const sh of state.shardsOnField) {
        const d = dist(sh.x, sh.y, w.x, w.y);
        if (d < 260) {
          sh.x += ((w.x - sh.x) / d) * pull * dt;
          sh.y += ((w.y - sh.y) / d) * pull * dt;
          if (d < 18) {
            state.shards += 1;
            state.hull = Math.min(100, state.hull + 1);
            sh.x = -100;
            sh.y = -100;
          }
        }
      }
      state.rocks = state.rocks.filter((r) => {
        const d = dist(r.x, r.y, w.x, w.y);
        if (d < 280) {
          r.x += ((w.x - r.x) / d) * pull * dt;
          r.y += ((w.y - r.y) / d) * pull * dt;
          if (d < 24) {
            addScore(state, crushRockScore());
            return false;
          }
        }
        return true;
      });
      const cd = dist(c.x, c.y, w.x, w.y);
      if (cd < 300) {
        c.vx += ((w.x - c.x) / cd) * pull * 1.4 * dt;
        c.vy += ((w.y - c.y) / cd) * pull * 1.4 * dt;
        if (cd < 20) {
          state.gameOver = true;
          state.gameOverReason = 'SWALLOWED';
          return;
        }
      }
    }
  }
  if (state.wellFlash > 0) state.wellFlash -= dt * 2;

  // Integrate the comet.
  c.vx *= DRAG;
  c.vy *= DRAG;
  c.x += c.vx * dt;
  c.y += c.vy * dt;
  c.trail.push({ x: c.x, y: c.y, age: 0 });
  if (c.trail.length > 14) c.trail.shift();
  for (const t of c.trail) t.age += dt;
  if (c.x < 12 || c.x > 1268 || c.y < 12 || c.y > 708) {
    c.vx *= -0.6;
    c.vy *= -0.6;
    c.x = Math.max(12, Math.min(1268, c.x));
    c.y = Math.max(12, Math.min(708, c.y));
    damageHull(state, 1);
  }

  // Shards: eat them for score + hull.
  state.shardsOnField = state.shardsOnField.filter((sh) => {
    if (sh.x < 0) return false;
    if (dist(sh.x, sh.y, c.x, c.y) < 22) {
      state.shards += 1;
      state.hull = Math.min(100, state.hull + 1);
      c.hull = state.hull;
      addScore(state, sh.value);
      return false;
    }
    return true;
  });

  // Rocks: graze costs 1 hull, a hit costs 3.
  for (const r of state.rocks) {
    r.x += r.vx * dt;
    r.y += r.vy * dt;
    if (r.x < 0 || r.x > 1280) r.vx *= -1;
    if (r.y < 0 || r.y > 720) r.vy *= -1;
    const d = dist(r.x, r.y, c.x, c.y);
    if (d < r.radius + COMET_RADIUS + 6 && d >= r.radius + COMET_RADIUS) {
      damageHull(state, 1);
    } else if (d < r.radius + COMET_RADIUS) {
      damageHull(state, 3);
      r.x = -100;
      r.y = -100;
    }
  }
  state.rocks = state.rocks.filter((r) => r.x >= 0);

  // Wave timer.
  state.timerSeconds -= dt;
  if (state.timerSeconds <= 0) {
    state.timerSeconds = 60;
    state.wave = Math.min(9, state.wave + 1);
  }
  const t = Math.max(0, Math.ceil(state.timerSeconds));
  state.timerText = `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`;

  // Flare countdown.
  state.flareCountdown -= dt;
  if (state.flareCountdown <= 0) {
    state.flareCountdown = 8;
    state.flaresIncoming = 2;
  }
}
export { WELL_CRUSH_SCORE };
