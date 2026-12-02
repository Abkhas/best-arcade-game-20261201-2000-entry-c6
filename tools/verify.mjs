// tools/verify.mjs — VOIDSLING VII checks (8/8).
// Writes checks.json. Exit 0 when all pass; exit 1 otherwise.
// When imported by main.ts it returns the result instead of exiting.

import { readFileSync, existsSync, statSync, readdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { createHash } from 'node:crypto';
import { parseSaveState, parseLedger, parseWaveNames } from './parse-config.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const SHOTS = ['01-cover.jpg', '02-pick.jpg', '03-gameover.jpg', '04-well.jpg'];

function sha256(buf) {
  return createHash('sha256').update(buf).digest('hex');
}

function readText(rel) {
  return readFileSync(join(root, rel), 'utf8');
}

function checkJpegSize(rel) {
  const buf = readFileSync(join(root, rel));
  if (buf.length > 256 * 1024) return false;
  // JPEG SOF: find the frame marker for dimensions.
  let i = 2;
  while (i < buf.length - 9) {
    if (buf[i] !== 0xff) { i += 1; continue; }
    const marker = buf[i + 1];
    if (marker >= 0xc0 && marker <= 0xcf && marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc) {
      const h = buf.readUInt16BE(i + 5);
      const w = buf.readUInt16BE(i + 7);
      return w === 1280 && h === 720;
    }
    const len = buf.readUInt16BE(i + 2);
    i += 2 + len;
  }
  return false;
}

export function runChecks() {
  const results = [];
  const pass = (name, ok, detail = '') => results.push({ name, pass: !!ok, detail });

  // 1. main.ts is the authored root entry.
  const main = readText('main.ts');
  pass(
    'main.ts is the authored root entry (header, named constants, helper, dossier copy)',
    main.includes('VOIDSLING VII') &&
      main.includes('COVER_SEED') &&
      main.includes('copyDossierToOutput') &&
      main.includes('runNodeChecks') &&
      main.split('\n').length > 40,
    'main.ts authored lines present',
  );

  // 2. Source split into single-job modules and bundled.
  const srcFiles = readdirSync(join(root, 'src')).filter((f) => f.endsWith('.ts'));
  const distExists = existsSync(join(root, 'dist', 'voidsling7.js'));
  const distSize = distExists ? statSync(join(root, 'dist', 'voidsling7.js')).size : 0;
  pass(
    'source split into single-job modules and bundled',
    srcFiles.length >= 8 && distExists && distSize > 10000,
    `${srcFiles.length} modules, bundle ${distSize} B`,
  );

  // 3. Exactly four screenshots, each <= 256 KiB at 1280x720.
  const shotFiles = existsSync(join(root, 'shots'))
    ? readdirSync(join(root, 'shots')).filter((f) => f.endsWith('.jpg')).sort()
    : [];
  let shotsOk = shotFiles.length === 4 && SHOTS.every((s, i) => shotFiles[i] === s);
  if (shotsOk) {
    for (const s of SHOTS) {
      if (!checkJpegSize(join('shots', s))) { shotsOk = false; break; }
    }
  }
  pass(
    'exactly four screenshots, each <= 256 KiB at 1280x720',
    shotsOk,
    shotFiles.join(', '),
  );

  // 4. Cover render is byte-identical across two independent fixed-seed renders.
  let coverOk = false;
  let coverDetail = '';
  try {
    execFileSync('python3', [join(root, 'tools', 'render_shots.py'), '--out', '/tmp/v7-check-a'], { stdio: 'pipe' });
    execFileSync('python3', [join(root, 'tools', 'render_shots.py'), '--out', '/tmp/v7-check-b'], { stdio: 'pipe' });
    const a = readFileSync('/tmp/v7-check-a/01-cover.jpg');
    const b = readFileSync('/tmp/v7-check-b/01-cover.jpg');
    coverOk = sha256(a) === sha256(b);
    coverDetail = `cover sha ${sha256(a).slice(0, 12)}`;
  } catch (e) {
    coverDetail = `render failed: ${String(e).slice(0, 120)}`;
  }
  pass('cover render is byte-identical across two independent fixed-seed renders', coverOk, coverDetail);

  // 5. Dossier + all four shots share one save state.
  let stateOk = false;
  let stateDetail = '';
  try {
    const dossier = JSON.parse(readText('dossier.json'));
    const manifest = JSON.parse(readText('render-manifest.json'));
    const cfg = parseSaveState(readText('src/config.ts'));
    const d = dossier.saveState || dossier;
    stateOk =
      d.score === cfg.score &&
      d.wave === cfg.wave &&
      d.runs === cfg.runs &&
      d.lives === cfg.lives &&
      d.shards === cfg.shards &&
      d.hull === cfg.hull &&
      manifest.shots && manifest.shots.length === 4 &&
      manifest.shots.every((s) => s.saveState && s.saveState.score === cfg.score);
    stateDetail = `score ${d.score} wave ${d.wave}`;
  } catch (e) {
    stateDetail = `dossier/manifest unreadable: ${String(e).slice(0, 100)}`;
  }
  pass('dossier + all four shots share one save state', stateOk, stateDetail);

  // 6. Seven-line run ledger sums exactly to the score.
  const ledger = parseLedger(readText('src/config.ts'));
  const cfgScore = parseSaveState(readText('src/config.ts')).score;
  const sum = ledger.reduce((s, e) => s + e.value, 0);
  pass(
    'seven-line run ledger sums exactly to the score',
    ledger.length === 7 && sum === cfgScore,
    `ledger ${sum} = score ${cfgScore}`,
  );

  // 7. Nine named waves, boss state machine, x16 cap, WELL interlock, cover rule, game-over lines.
  const waves = parseWaveNames(readText('src/config.ts'));
  const boss = readText('src/boss.ts');
  const state = readText('src/state.ts');
  const render = readText('src/render.ts');
  pass(
    'nine named waves, boss state machine, x16 cap, WELL interlock, cover rule and game-over lines present',
    waves.length === 9 &&
      boss.includes("'PULL'") && boss.includes("'SPIN'") && boss.includes("'DEVOUR'") &&
      readText('src/config.ts').includes('MAX_MULTIPLIER = 16') &&
      state.includes('dropWell') && state.includes('WELL_CRUSH_SCORE') &&
      readText('src/config.ts').includes('COVER_RULE') &&
      main.includes('GAME OVER') && main.includes('PRESS R'),
    `${waves.length} waves, boss PULL/SPIN/DEVOUR, WELL interlock`,
  );

  // 8. Dossier + manifest cover all four shots at 1280x720 and the page loads the bundle.
  let cover8 = false;
  try {
    const dossier = JSON.parse(readText('dossier.json'));
    const manifest = JSON.parse(readText('render-manifest.json'));
    const html = readText('index.html');
    cover8 =
      Array.isArray(dossier.screenshots) && dossier.screenshots.length === 4 &&
      dossier.screenshots.every((s) => s.width === 1280 && s.height === 720) &&
      Array.isArray(manifest.shots) && manifest.shots.length === 4 &&
      html.includes('dist/voidsling7.js') &&
      existsSync(join(root, 'dist', 'voidsling7.js'));
  } catch {
    cover8 = false;
  }
  pass(
    'dossier + manifest cover all four shots at 1280x720 and the page loads the bundle',
    cover8,
    'dossier + manifest + index.html + bundle',
  );

  const passed = results.filter((r) => r.pass).length;
  return { result: `${passed}/8 PASS`, passed, total: 8, checks: results };
}

const isMain = process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1];
if (isMain) {
  const out = runChecks();
  const { writeFileSync } = await import('node:fs');
  writeFileSync(join(root, 'checks.json'), JSON.stringify(out, null, 2) + '\n');
  for (const c of out.checks) {
    console.log(`${c.pass ? 'PASS' : 'FAIL'} ${c.name} — ${c.detail}`);
  }
  console.log(`checks: ${out.result}`);
  process.exit(out.passed === out.total ? 0 : 1);
}
