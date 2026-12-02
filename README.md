# VOIDSLING VII — Gravity Well

[![Play on make.fun](https://make.fun/competitions/best-arcade-game-20261201-2000/badge)](https://make.fun/competitions/best-arcade-game-20261201-2000)
[![Entry](https://img.shields.io/badge/make.fun-entry-c6)](https://github.com/Abkhas/best-arcade-game-20261201-2000-entry-c6)
[![make.fun](https://img.shields.io/badge/make.fun-bounty-blue)](https://make.fun/competitions/best-arcade-game-20261201-2000)

Pilot the comet EMBER through a drowned star system: slingshot around
glowing jellyfish planets, eat the shards, and drop a **GRAVITY WELL**
that harvests for you — and can swallow you too.

**The rule, in one line:** SLINGSHOT THE PLANETS — THE CLOSER, THE
FASTER. EAT THE SHARDS. DON'T TOUCH THE DARK.

## The second interlock — GRAVITY WELL

Press **[G]** to drop a gravity well (1 charge + 5 shards, lasts 6s).
The well pulls shards and rocks toward it: rocks crushed in the well
score **+200 each**, shards pulled in are collected automatically. But
the well also pulls the comet — touch its core and you are
**SWALLOWED**. Close slingshot passes restore well charges (max 3).
You create your own danger to harvest.

## Controls

- **Arrows / WASD** — steer (answers in the same frame)
- **[B] BURST** — spend 10 shards, clear rocks in a radius
- **[O] ORBIT LOCK** — spend 5 shards, lock an orbit, harvest next wave
- **[G] GRAVITY WELL** — 1 charge + 5 shards, 6s harvest vortex
- **[R]** — instant restart

## The boss — THE VOID KING

A black-hole trench with a glowing rim. State machine:
**PULL** (giant gravity well drags you — slingshot to escape) →
**SPIN** (spinning debris ring — dodge) → **DEVOUR** (drops 12 rocks
at once — BURST, WELL, or die). HP 2/5.

## Save state (one state, every screen)

WAVE 3 THE KING · SCORE 29870 · BEST 32540 · RUNS 38 · LIVES 4 ·
SHARDS 29 · HULL 74% · WELL 2/3 · ×12 · BOSS HP 2/5 · 0:44

## Run

```sh
npm install
npm run build
npm run serve   # http://localhost:8123/ (?shot=cover|pick|gameover|well)
```

## Checks

```sh
npm run typecheck   # tsc --noEmit
node tools/verify.mjs   # checks.json 8/8 PASS
```
