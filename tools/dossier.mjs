// tools/dossier.mjs — VOIDSLING VII dossier generator.
// Writes dossier.json from the config save state + ledger + shot manifest.

import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { createHash } from 'node:crypto';
import { parseSaveState, parseLedger, parseWaveNames } from './parse-config.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const SHOT_META = [
  { file: '01-cover.jpg', label: 'cover', note: 'Live play: EMBER slingshots NEREUS, SLINGSHOT! x12, THE VOID KING pulls.' },
  { file: '02-pick.jpg', label: 'pick', note: 'WAVE CLEAR — PICK 1 OF 3: WIDER WELL / +1 WELL CHARGE / STRONGER HULL.' },
  { file: '03-gameover.jpg', label: 'gameover', note: 'GAME OVER — THE PLANET TOOK EMBER. Final score 29870, 7-line ledger, boss alive.' },
  { file: '04-well.jpg', label: 'well', note: 'GRAVITY WELL moment: the well crushes rocks while EMBER keeps clear of its core.' },
];

function sha256File(p) {
  return createHash('sha256').update(readFileSync(p)).digest('hex');
}

export function buildDossier() {
  const cfgText = readFileSync(join(root, 'src', 'config.ts'), 'utf8');
  const save = parseSaveState(cfgText);
  const ledger = parseLedger(cfgText);
  const waves = parseWaveNames(cfgText);
  const saveState = {
    wave: save.wave,
    waveName: save.waveName,
    score: save.score,
    best: save.best,
    runs: save.runs,
    lives: save.lives,
    shards: save.shards,
    hull: save.hull,
    wellCharges: save.wellCharges,
    wellMax: save.wellMax,
    multiplier: save.multiplier,
    bossHp: save.bossHp,
    bossHpMax: save.bossHpMax,
    timerText: save.timerText,
  };
  const screenshots = SHOT_META.map((s) => {
    const p = join(root, 'shots', s.file);
    return {
      file: s.file,
      label: s.label,
      note: s.note,
      width: 1280,
      height: 720,
      sha256: existsSync(p) ? sha256File(p) : '',
      saveState: { ...saveState },
    };
  });
  return {
    title: 'VOIDSLING VII',
    entry: 'main.ts',
    score: save.score,
    wave: save.wave,
    waveName: save.waveName,
    pitch:
      'Pilot the comet EMBER through a drowned star system: slingshot around glowing jellyfish planets, eat the shards, and drop a GRAVITY WELL that harvests for you — and can swallow you too.',
    coverRule:
      "SLINGSHOT THE PLANETS — THE CLOSER, THE FASTER. EAT THE SHARDS. DON'T TOUCH THE DARK.",
    controls:
      'Arrows/WASD steer · [B] BURST (10 shards) · [O] ORBIT LOCK (5 shards) · [G] GRAVITY WELL (1 charge + 5 shards) · [R] instant restart',
    mechanics: [
      'Slingshot: the closer the pass, the faster the comet and the higher the multiplier (to x16); touching a planet is death.',
      'Gravity well: [G] drops a well (1 charge + 5 shards, 6s) that pulls shards and rocks in — rocks crushed for +200 each — but it also pulls the comet; touching its core is SWALLOWED.',
      'Shards: score + hull repair. Burst: 10 shards clears rocks in radius. Orbit lock: 5 shards harvests next wave.',
      'Boss THE VOID KING: PULL -> SPIN -> DEVOUR, 12-rock volley. Solar flares: 2 incoming, 8s countdown.',
    ],
    waves,
    saveState,
    scoreBreakdown: ledger,
    screenshots,
  };
}

const isMain = process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1];
if (isMain) {
  const dossier = buildDossier();
  writeFileSync(join(root, 'dossier.json'), JSON.stringify(dossier, null, 2) + '\n');
  console.log(`dossier: score ${dossier.score}, ${dossier.screenshots.length} shots`);
}
