// src/render.ts — VOIDSLING VII canvas renderer.
// Deep bioluminescent ocean: near-black teal water, glowing jellyfish
// planets, a lanternfish comet, and a trench boss with a glowing rim.
// Flat glow shapes on dark water ARE the look — deliberate, not unfinished.

import { PALETTE, FONTS, VIEW, COVER_RULE } from './config.ts';
import type { GameState } from './state.ts';
import { bossPhaseLabel } from './boss.ts';

function glowCircle(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  color: string,
  alpha: number,
): void {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color);
  g.addColorStop(1, 'rgba(1,22,28,0)');
  ctx.globalAlpha = alpha;
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;
}

function pill(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  fill: string,
  stroke: string,
): void {
  ctx.fillStyle = fill;
  ctx.strokeStyle = stroke;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, h / 2);
  ctx.fill();
  ctx.stroke();
}

export function drawHeadline(
  ctx: CanvasRenderingContext2D,
  text: string,
  sub: string,
): void {
  ctx.save();
  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.white;
  ctx.font = `bold 64px ${FONTS.display}`;
  ctx.shadowColor = PALETTE.glowCyan;
  ctx.shadowBlur = 24;
  ctx.fillText(text, VIEW.w / 2, 560);
  ctx.shadowBlur = 0;
  ctx.fillStyle = PALETTE.glowTeal;
  ctx.font = `bold 22px ${FONTS.hud}`;
  ctx.fillText(sub, VIEW.w / 2, 596);
  ctx.restore();
}

export function drawScene(
  ctx: CanvasRenderingContext2D,
  state: GameState,
  now = 0,
): void {
  const w = VIEW.w;
  const h = VIEW.h;

  // Water: deep teal gradient.
  const bg = ctx.createLinearGradient(0, 0, 0, h);
  bg.addColorStop(0, '#03222b');
  bg.addColorStop(1, '#01161c');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Plankton: faint drifting specks.
  ctx.fillStyle = PALETTE.glowTeal;
  for (let i = 0; i < 90; i++) {
    const px = ((i * 137.5 + now * 4) % w);
    const py = ((i * 89.3 + now * 2) % h);
    ctx.globalAlpha = 0.12 + ((i * 7) % 10) / 60;
    ctx.fillRect(px, py, 2, 2);
  }
  ctx.globalAlpha = 1;

  // Gravity well: a swirling vortex with a bright rim.
  if (state.well.active) {
    const wx = state.well.x;
    const wy = state.well.y;
    glowCircle(ctx, wx, wy, 150, '#6ff2ff', 0.5);
    ctx.strokeStyle = PALETTE.glowCyan;
    ctx.lineWidth = 3;
    for (let ring = 0; ring < 3; ring++) {
      ctx.globalAlpha = 0.9 - ring * 0.25;
      ctx.beginPath();
      ctx.arc(wx, wy, 30 + ring * 22 + Math.sin(now * 2 + ring) * 4, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#01161c';
    ctx.beginPath();
    ctx.arc(wx, wy, 18, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = PALETTE.white;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = PALETTE.danger;
    ctx.font = `bold 15px ${FONTS.hud}`;
    ctx.textAlign = 'center';
    ctx.fillText('WELL — DO NOT ENTER', wx, wy + 62);
  }

  // Jellyfish planets: glow halo, translucent bell, tentacles, gravity ring.
  for (const p of state.planets) {
    glowCircle(ctx, p.x, p.y, p.ringRadius + 40, p.glow, 0.35);
    // Gravity ring.
    ctx.strokeStyle = p.ringHue;
    ctx.globalAlpha = 0.75;
    ctx.lineWidth = 2;
    ctx.setLineDash([10, 8]);
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.ringRadius, now * p.spin * 0.2, now * p.spin * 0.2 + Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.globalAlpha = 1;
    // Tentacles.
    ctx.strokeStyle = p.hue;
    ctx.globalAlpha = 0.6;
    ctx.lineWidth = 2;
    for (let t = 0; t < p.tentacles; t++) {
      const a = (t / p.tentacles) * Math.PI * 2;
      const sway = Math.sin(now * 1.5 + t) * 8;
      ctx.beginPath();
      ctx.moveTo(p.x + Math.cos(a) * p.bellRadius * 0.7, p.y + Math.sin(a) * p.bellRadius * 0.7);
      ctx.quadraticCurveTo(
        p.x + Math.cos(a) * (p.bellRadius + 26) + sway,
        p.y + Math.sin(a) * (p.bellRadius + 26),
        p.x + Math.cos(a) * (p.bellRadius + 48) + sway * 1.6,
        p.y + Math.sin(a) * (p.bellRadius + 48) + 10,
      );
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
    // Bell.
    const bell = ctx.createRadialGradient(
      p.x, p.y - p.bellRadius * 0.3, 4, p.x, p.y, p.bellRadius,
    );
    bell.addColorStop(0, '#eafffb');
    bell.addColorStop(0.45, p.hue);
    bell.addColorStop(1, 'rgba(1,22,28,0.1)');
    ctx.globalAlpha = 0.9;
    ctx.fillStyle = bell;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.bellRadius, Math.PI, 0);
    ctx.closePath();
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.strokeStyle = PALETTE.white;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.bellRadius, Math.PI, 0);
    ctx.stroke();
    // Name + orbit-harvest number.
    ctx.fillStyle = PALETTE.white;
    ctx.font = `bold 18px ${FONTS.hud}`;
    ctx.textAlign = 'center';
    ctx.fillText(p.name, p.x, p.y - p.bellRadius - 14);
    ctx.fillStyle = PALETTE.glowAmber;
    ctx.font = `bold 16px ${FONTS.hud}`;
    ctx.fillText('20', p.x, p.y + p.ringRadius + 22);
  }

  // Shards: glowing plankton dots.
  for (const sh of state.shardsOnField) {
    if (sh.x < 0) continue;
    const pulse = 0.6 + Math.sin(now * 3 + sh.pulse) * 0.3;
    glowCircle(ctx, sh.x, sh.y, 14, PALETTE.glowCyan, pulse);
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(sh.x, sh.y, 3.5, 0, Math.PI * 2);
    ctx.fill();
  }

  // Rocks: dark basalt with a danger rim.
  for (const r of state.rocks) {
    if (r.x < 0) continue;
    glowCircle(ctx, r.x, r.y, r.radius + 10, PALETTE.danger, 0.3);
    ctx.fillStyle = '#0a2a33';
    ctx.beginPath();
    ctx.arc(r.x, r.y, r.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = PALETTE.danger;
    ctx.lineWidth = 2;
    ctx.stroke();
  }

  // Boss: THE VOID KING as an abyssal trench with a glowing rim.
  const b = state.boss;
  glowCircle(ctx, b.x, b.y, b.radius + 46, '#ff5d73', 0.4);
  ctx.fillStyle = '#000a0d';
  ctx.beginPath();
  ctx.arc(b.x, b.y, b.radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = PALETTE.glowCyan;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(b.x, b.y, b.radius, 0, Math.PI * 2);
  ctx.stroke();
  // HP pips on the trench rim.
  for (let i = 0; i < b.hpMax; i++) {
    ctx.fillStyle = i < b.hp ? '#ff5d73' : '#12333d';
    ctx.beginPath();
    ctx.arc(b.x - 40 + i * 20, b.y - b.radius - 16, 6, 0, Math.PI * 2);
    ctx.fill();
  }
  pill(ctx, b.x - 150, b.y + b.radius + 10, 300, 30, 'rgba(1,22,28,0.85)', PALETTE.glowCyan);
  ctx.fillStyle = PALETTE.white;
  ctx.font = `bold 14px ${FONTS.hud}`;
  ctx.textAlign = 'center';
  ctx.fillText(`THE VOID KING · HP ${b.hp}/${b.hpMax} · ${b.phase}`, b.x, b.y + b.radius + 30);
  ctx.fillStyle = PALETTE.glowAmber;
  ctx.font = `bold 16px ${FONTS.hud}`;
  ctx.fillText(bossPhaseLabel(b), b.x, b.y + b.radius + 54);

  // Comet trail: a lanternfish glow.
  const c = state.comet;
  for (let i = 0; i < c.trail.length; i++) {
    const t = c.trail[i];
    const a = 0.12 + (i / c.trail.length) * 0.5;
    glowCircle(ctx, t.x, t.y, 16, PALETTE.glowCyan, a);
  }
  glowCircle(ctx, c.x, c.y, 34, PALETTE.glowCyan, 0.85);
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(c.x, c.y, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.glowAmber;
  ctx.font = `bold 20px ${FONTS.hud}`;
  ctx.textAlign = 'center';
  ctx.fillText(`×${state.multiplier}`, c.x, c.y - 26);

  // HUD: one deep-teal skin, gold-cyan accents.
  // Top bar: score left, wave + timer right.
  pill(ctx, 16, 12, 300, 52, 'rgba(1,22,28,0.85)', PALETTE.glowTeal);
  ctx.fillStyle = PALETTE.dim;
  ctx.font = `bold 13px ${FONTS.hud}`;
  ctx.textAlign = 'left';
  ctx.fillText('SCORE', 30, 32);
  ctx.fillStyle = PALETTE.white;
  ctx.font = `bold 30px ${FONTS.display}`;
  ctx.fillText(String(state.score), 30, 58);
  ctx.fillStyle = PALETTE.dim;
  ctx.font = `bold 13px ${FONTS.hud}`;
  ctx.textAlign = 'right';
  ctx.fillText(`BEST ${state.best}`, 300, 32);

  pill(ctx, 964, 12, 300, 52, 'rgba(1,22,28,0.85)', PALETTE.glowTeal);
  ctx.fillStyle = PALETTE.white;
  ctx.font = `bold 22px ${FONTS.display}`;
  ctx.textAlign = 'right';
  ctx.fillText(`WAVE ${state.wave} · ${state.waveName}`, 1250, 34);
  ctx.fillStyle = PALETTE.glowAmber;
  ctx.font = `bold 20px ${FONTS.hud}`;
  ctx.fillText(`${state.timerText} — WAVE ENDS`, 1250, 58);

  // Bottom-left: lives, hull, shards, well charges.
  pill(ctx, 16, 648, 470, 58, 'rgba(1,22,28,0.85)', PALETTE.glowTeal);
  ctx.fillStyle = PALETTE.white;
  ctx.font = `bold 18px ${FONTS.hud}`;
  ctx.textAlign = 'left';
  ctx.fillText(`LIVES ${'●'.repeat(state.lives)}${'○'.repeat(Math.max(0, 6 - state.lives))}`, 30, 672);
  ctx.fillStyle = PALETTE.glowTeal;
  ctx.fillText(`HULL ${state.hull}%`, 30, 696);
  ctx.fillStyle = PALETTE.glowCyan;
  ctx.fillText(`SHARDS ${state.shards}`, 190, 672);
  ctx.fillStyle = state.wellCharges > 0 ? PALETTE.glowGreen : PALETTE.danger;
  const dots = '●'.repeat(state.wellCharges) + '○'.repeat(Math.max(0, state.wellMax - state.wellCharges));
  ctx.fillText(`WELL ${dots} [G]`, 190, 696);

  // Bottom-right: burst + orbit lock.
  pill(ctx, 830, 648, 434, 58, 'rgba(1,22,28,0.85)', PALETTE.glowTeal);
  ctx.fillStyle = PALETTE.white;
  ctx.font = `bold 18px ${FONTS.hud}`;
  ctx.textAlign = 'left';
  ctx.fillText('[B] BURST 10 · [O] ORBIT LOCK 5', 846, 672);
  ctx.fillStyle = PALETTE.glowAmber;
  ctx.fillText('NEXT WAVE IN 0:05', 846, 696);

  // Flare warning, top-right under the wave bar.
  pill(ctx, 964, 72, 300, 30, 'rgba(1,22,28,0.85)', PALETTE.danger);
  ctx.fillStyle = PALETTE.danger;
  ctx.font = `bold 15px ${FONTS.hud}`;
  ctx.textAlign = 'right';
  ctx.fillText(`FLARES · ${state.flaresIncoming} INCOMING · ${state.flareCountdown}s`, 1250, 93);

  // The one-line rule, small, bottom-centre.
  ctx.fillStyle = PALETTE.dim;
  ctx.font = `14px ${FONTS.hud}`;
  ctx.textAlign = 'center';
  ctx.fillText(COVER_RULE, w / 2, 640);
}

export function render(
  ctx: CanvasRenderingContext2D,
  state: GameState,
  now = 0,
): void {
  drawScene(ctx, state, now);
  if (!state.gameOver) {
    drawHeadline(ctx, `SLINGSHOT! ×${state.multiplier}`, 'THE CLOSER, THE FASTER');
  }
}
