// tools/parse-config.mjs — VOIDSLING VII config reader for the tools.
// Reads the save state + ledger out of src/config.ts without executing it.

import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');

export function readConfigText() {
  return readFileSync(join(root, 'src', 'config.ts'), 'utf8');
}

export function parseSaveState(text) {
  const get = (key) => {
    const m = text.match(new RegExp(`${key}:\\s*('([^']*)'|(\\d+))`));
    if (!m) return undefined;
    return m[2] !== undefined ? m[2] : Number(m[3]);
  };
  return {
    wave: get('wave'),
    waveName: get('waveName'),
    score: get('score'),
    best: get('best'),
    runs: get('runs'),
    lives: get('lives'),
    shards: get('shards'),
    hull: get('hull'),
    wellCharges: get('wellCharges'),
    wellMax: get('wellMax'),
    multiplier: get('multiplier'),
    bossHp: get('bossHp'),
    bossHpMax: get('bossHpMax'),
    timerText: get('timerText'),
  };
}

export function parseLedger(text) {
  const entries = [];
  const re = /\{\s*label:\s*'([^']+)',\s*value:\s*(\d+)\s*\}/g;
  let m;
  while ((m = re.exec(text)) !== null) {
    entries.push({ label: m[1], value: Number(m[2]) });
  }
  return entries;
}

export function parseWaveNames(text) {
  const m = text.match(/WAVE_NAMES = \[([\s\S]*?)\];/);
  if (!m) return [];
  return [...m[1].matchAll(/'([^']+)'/g)].map((x) => x[1]);
}
