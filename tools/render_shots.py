#!/usr/bin/env python3
"""VOIDSLING VII — Pillow shot renderer (bioluminescent ocean).

Renders the 4 shots (1280x720 JPEG, <=256 KiB) from a fixed seed so the
cover is byte-identical across runs. Flat glow shapes on dark water ARE
the look: jellyfish planets, a lanternfish comet, a trench boss.
Usage: python3 tools/render_shots.py [--out DIR]
Default out is the repo shots/ dir; it also writes render-manifest.json
and refreshes dossier.json (repo mode only).
"""

import argparse
import hashlib
import json
import math
import os
import random
import subprocess
import sys

from PIL import Image, ImageDraw, ImageFont

W, H = 1280, 720
SEED = 1583573103
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FONT_SERIF = "/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf"
FONT_SANS = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
FONT_SANS_REG = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"

SAVE = {
    "wave": 3, "waveName": "THE KING", "score": 29870, "best": 32540,
    "runs": 38, "lives": 4, "shards": 29, "hull": 74,
    "wellCharges": 2, "wellMax": 3, "multiplier": 12,
    "bossHp": 2, "bossHpMax": 5, "timerText": "0:44",
}
LEDGER = [
    ("SLINGSHOT CHAIN", 10400), ("STAR SHARDS", 6900), ("WELL CRUSHES", 4800),
    ("WAVE CLEARS", 3100), ("BOSS DAMAGE", 2450), ("FLARE DODGES", 1520),
    ("ORBIT HARVESTS", 700),
]
PLANETS = [
    {"name": "NEREUS", "x": 300, "y": 300, "bell": 64, "ring": 110,
     "hue": (46, 230, 200), "ringHue": (111, 242, 255), "tentacles": 9},
    {"name": "THALASSA", "x": 980, "y": 280, "bell": 72, "ring": 122,
     "hue": (125, 255, 158), "ringHue": (111, 242, 255), "tentacles": 11},
    {"name": "PELAGIA", "x": 640, "y": 520, "bell": 56, "ring": 96,
     "hue": (255, 209, 102), "ringHue": (111, 242, 255), "tentacles": 8},
]
SHARDS = [
    (210, 180), (260, 150), (330, 210), (420, 140), (500, 200),
    (760, 160), (840, 210), (920, 150), (1010, 230), (1090, 170),
    (180, 420), (250, 470), (420, 430), (560, 380), (760, 430),
    (880, 470), (1040, 420), (1120, 470), (640, 330), (700, 260),
]
ROCKS = [(150, 250, 14), (1120, 320, 16), (640, 640, 12), (420, 600, 13)]

BG_DEEP = (1, 22, 28)
BG_MID = (3, 34, 43)
CYAN = (111, 242, 255)
TEAL = (46, 230, 200)
GREEN = (125, 255, 158)
AMBER = (255, 209, 102)
WHITE = (234, 255, 251)
DANGER = (255, 93, 115)
DIM = (91, 138, 148)


def font(path, size):
    return ImageFont.truetype(path, size)


def glow(img, x, y, r, color, alpha):
    """Radial glow: layered translucent circles on an overlay."""
    ov = Image.new("RGBA", img.size, (0, 0, 0, 0))
    d = ImageDraw.Draw(ov)
    steps = 14
    for i in range(steps, 0, -1):
        rr = r * i / steps
        a = int(alpha * 90 * (1 - i / steps) + 8)
        d.ellipse([x - rr, y - rr, x + rr, y + rr], fill=color + (a,))
    img.alpha_composite(ov)


def dashed_circle(d, x, y, r, color, width=2, dash=10, gap=8):
    total = 2 * math.pi * r
    seg = dash + gap
    n = int(total / seg)
    for i in range(n):
        a0 = 2 * math.pi * i * seg / total
        a1 = a0 + 2 * math.pi * dash / total
        d.arc([x - r, y - r, x + r, y + r], math.degrees(a0), math.degrees(a1),
              fill=color, width=width)


def pill(d, x, y, w, h, fill, stroke, width=2):
    d.rounded_rectangle([x, y, x + w, y + h], radius=h // 2,
                        fill=fill, outline=stroke, width=width)


def text(d, xy, s, f, color, anchor="la"):
    d.text(xy, s, font=f, fill=color, anchor=anchor)


def background():
    img = Image.new("RGBA", (W, H), BG_DEEP + (255,))
    d = ImageDraw.Draw(img)
    for y in range(H):
        t = y / H
        r = int(BG_MID[0] + (BG_DEEP[0] - BG_MID[0]) * t)
        g = int(BG_MID[1] + (BG_DEEP[1] - BG_MID[1]) * t)
        b = int(BG_MID[2] + (BG_DEEP[2] - BG_MID[2]) * t)
        d.line([(0, y), (W, y)], fill=(r, g, b))
    # Plankton specks (deterministic).
    rnd = random.Random(SEED)
    for _ in range(90):
        x = rnd.randint(0, W - 1)
        y = rnd.randint(0, H - 1)
        a = rnd.randint(20, 70)
        d.rectangle([x, y, x + 1, y + 1], fill=TEAL + (a,))
    return img


def draw_planets(img, d):
    for p in PLANETS:
        glow(img, p["x"], p["y"], p["ring"] + 40, p["hue"], 0.5)
        dashed_circle(d, p["x"], p["y"], p["ring"], p["ringHue"], width=2)
        # Tentacles.
        for t in range(p["tentacles"]):
            a = 2 * math.pi * t / p["tentacles"]
            x0 = p["x"] + math.cos(a) * p["bell"] * 0.7
            y0 = p["y"] + math.sin(a) * p["bell"] * 0.7
            x1 = p["x"] + math.cos(a) * (p["bell"] + 48)
            y1 = p["y"] + math.sin(a) * (p["bell"] + 48) + 10
            d.line([(x0, y0), (x1, y1)], fill=p["hue"] + (150,), width=2)
        # Bell: layered translucent half-discs (jellyfish dome).
        ov = Image.new("RGBA", img.size, (0, 0, 0, 0))
        od = ImageDraw.Draw(ov)
        for i in range(6, 0, -1):
            rr = p["bell"] * i / 6
            od.pieslice([p["x"] - rr, p["y"] - rr, p["x"] + rr, p["y"] + rr],
                        180, 360, fill=p["hue"] + (26,))
        od.pieslice([p["x"] - p["bell"], p["y"] - p["bell"],
                     p["x"] + p["bell"], p["y"] + p["bell"]],
                    180, 360, fill=(234, 255, 251, 60))
        img.alpha_composite(ov)
        d.arc([p["x"] - p["bell"], p["y"] - p["bell"],
               p["x"] + p["bell"], p["y"] + p["bell"]], 180, 360,
              fill=WHITE, width=3)
        text(d, (p["x"], p["y"] - p["bell"] - 16), p["name"],
             font(FONT_SANS, 18), WHITE, anchor="mb")
        text(d, (p["x"], p["y"] + p["ring"] + 24), "20",
             font(FONT_SANS, 16), AMBER, anchor="ma")


def draw_shards(img, d):
    for (x, y) in SHARDS:
        glow(img, x, y, 14, CYAN, 0.7)
        d.ellipse([x - 3.5, y - 3.5, x + 3.5, y + 3.5], fill=(255, 255, 255, 255))


def draw_rocks(img, d):
    for (x, y, r) in ROCKS:
        glow(img, x, y, r + 10, DANGER, 0.35)
        d.ellipse([x - r, y - r, x + r, y + r], fill=(10, 42, 51, 255),
                  outline=DANGER, width=2)


def draw_boss(img, d):
    bx, by, br = 640, 110, 58
    glow(img, bx, by, br + 46, DANGER, 0.45)
    d.ellipse([bx - br, by - br, bx + br, by + br], fill=(0, 10, 13, 255),
              outline=CYAN, width=3)
    for i in range(5):
        cx = bx - 40 + i * 20
        col = DANGER if i < 2 else (18, 51, 61)
        d.ellipse([cx - 6, by - br - 22, cx + 6, by - br - 10], fill=col + (255,))
    pill(d, bx - 150, by + br + 10, 300, 30, (1, 22, 28, 220), CYAN)
    text(d, (bx, by + br + 31), "THE VOID KING · HP 2/5 · PULL",
         font(FONT_SANS, 14), WHITE, anchor="mm")
    text(d, (bx, by + br + 56), "THE KING PULLS!",
         font(FONT_SANS, 16), AMBER, anchor="ma")


def draw_comet(img, d, cx, cy, mult=12):
    for i, (tx, ty) in enumerate([(cx - 60, cy + 40), (cx - 40, cy + 25), (cx - 20, cy + 12)]):
        glow(img, tx, ty, 16, CYAN, 0.25 + i * 0.15)
    glow(img, cx, cy, 34, CYAN, 0.9)
    d.ellipse([cx - 9, cy - 9, cx + 9, cy + 9], fill=(255, 255, 255, 255))
    text(d, (cx, cy - 28), f"×{mult}", font(FONT_SANS, 20), AMBER, anchor="mb")


def draw_well(img, d, wx, wy):
    glow(img, wx, wy, 150, CYAN, 0.55)
    for ring in range(3):
        r = 30 + ring * 22
        d.ellipse([wx - r, wy - r, wx + r, wy + r], outline=CYAN, width=3)
    d.ellipse([wx - 18, wy - 18, wx + 18, wy + 18], fill=(1, 22, 28, 255),
              outline=WHITE, width=2)
    text(d, (wx, wy + 62), "WELL — DO NOT ENTER",
         font(FONT_SANS, 15), DANGER, anchor="ma")


def draw_hud(d):
    # Pillow text anchors here are top-anchored ("la"/"ra"): y is the top
    # of the ascender, so text must start well inside each pill.
    pill(d, 16, 12, 300, 64, (1, 22, 28, 220), TEAL)
    text(d, (30, 22), "SCORE", font(FONT_SANS, 13), DIM, anchor="la")
    text(d, (30, 40), "29870", font(FONT_SERIF, 28), WHITE, anchor="la")
    text(d, (300, 22), "BEST 32540", font(FONT_SANS, 13), DIM, anchor="ra")
    pill(d, 964, 12, 300, 64, (1, 22, 28, 220), TEAL)
    text(d, (1250, 24), "WAVE 3 · THE KING", font(FONT_SERIF, 22), WHITE, anchor="ra")
    text(d, (1250, 48), "0:44 — WAVE ENDS", font(FONT_SANS, 20), AMBER, anchor="ra")
    pill(d, 16, 640, 470, 66, (1, 22, 28, 220), TEAL)
    text(d, (30, 652), "LIVES ●●●●○○", font(FONT_SANS, 18), WHITE, anchor="la")
    text(d, (30, 676), "HULL 74%", font(FONT_SANS, 18), TEAL, anchor="la")
    text(d, (190, 652), "SHARDS 29", font(FONT_SANS, 18), CYAN, anchor="la")
    text(d, (190, 676), "WELL ●●○ [G]", font(FONT_SANS, 18), GREEN, anchor="la")
    pill(d, 830, 640, 434, 66, (1, 22, 28, 220), TEAL)
    text(d, (846, 652), "[B] BURST 10 · [O] ORBIT LOCK 5", font(FONT_SANS, 18), WHITE, anchor="la")
    text(d, (846, 676), "NEXT WAVE IN 0:05", font(FONT_SANS, 18), AMBER, anchor="la")
    pill(d, 964, 84, 300, 30, (1, 22, 28, 220), DANGER)
    text(d, (1250, 90), "FLARES · 2 INCOMING · 8s", font(FONT_SANS, 15), DANGER, anchor="ra")
    text(d, (640, 622), "SLINGSHOT THE PLANETS — THE CLOSER, THE FASTER. EAT THE SHARDS. DON'T TOUCH THE DARK.",
         font(FONT_SANS_REG, 15), DIM, anchor="ma")


def headline(d, big, small):
    text(d, (640, 560), big, font(FONT_SERIF, 64), WHITE, anchor="mm")
    text(d, (640, 596), small, font(FONT_SANS, 22), TEAL, anchor="ma")


def cover():
    img = background()
    d = ImageDraw.Draw(img, "RGBA")
    draw_planets(img, d)
    draw_shards(img, d)
    draw_rocks(img, d)
    draw_boss(img, d)
    draw_comet(img, d, 420, 260, 12)
    draw_hud(d)
    headline(d, "SLINGSHOT! ×12", "THE CLOSER, THE FASTER")
    return img


def pick():
    img = background()
    d = ImageDraw.Draw(img, "RGBA")
    draw_planets(img, d)
    draw_shards(img, d)
    draw_boss(img, d)
    draw_comet(img, d, 640, 400, 12)
    draw_hud(d)
    d.rectangle([140, 120, 1140, 580], fill=(1, 22, 28, 225), outline=TEAL, width=3)
    text(d, (640, 190), "WAVE CLEAR — PICK 1 OF 3", font(FONT_SERIF, 44), WHITE, anchor="mm")
    cards = [
        ("WIDER WELL", "Well radius +40. Swallow more."),
        ("+1 WELL CHARGE", "Max well charges 3 → 4."),
        ("STRONGER HULL", "Hull +25. Graze less, live longer."),
    ]
    for i, (title, desc) in enumerate(cards):
        x = 180 + i * 320
        d.rounded_rectangle([x, 230, x + 280, 490], radius=16,
                            fill=(3, 34, 43, 245), outline=CYAN, width=2)
        text(d, (x + 140, 300), title, font(FONT_SANS, 24), CYAN, anchor="mm")
        text(d, (x + 140, 340), desc, font(FONT_SANS_REG, 17), WHITE, anchor="mm")
        text(d, (x + 140, 440), "TAKE IT", font(FONT_SANS, 20), AMBER, anchor="mm")
    text(d, (640, 540), "SCORE 29870 · WAVE 3 CLEARED", font(FONT_SANS_REG, 16), DIM, anchor="mm")
    return img


def gameover():
    img = background()
    d = ImageDraw.Draw(img, "RGBA")
    draw_planets(img, d)
    draw_boss(img, d)
    draw_comet(img, d, 300, 300, 12)
    ov = Image.new("RGBA", img.size, (1, 10, 13, 210))
    img.alpha_composite(ov)
    d = ImageDraw.Draw(img, "RGBA")
    text(d, (640, 180), "GAME OVER", font(FONT_SERIF, 72), DANGER, anchor="mm")
    text(d, (640, 230), "THE PLANET TOOK EMBER — PLANET HIT",
         font(FONT_SANS, 28), WHITE, anchor="mm")
    text(d, (640, 310), "FINAL SCORE 29870", font(FONT_SERIF, 56), AMBER, anchor="mm")
    y = 360
    for label, value in LEDGER:
        text(d, (420, y), label, font(FONT_SANS_REG, 20), WHITE, anchor="lm")
        text(d, (860, y), str(value), font(FONT_SANS_REG, 20), WHITE, anchor="rm")
        y += 30
    text(d, (640, y + 16), "BOSS ALIVE: THE VOID KING · HP 2/5 · MAX CHAIN ×12",
         font(FONT_SANS, 20), CYAN, anchor="mm")
    text(d, (640, y + 52), "BEST 32540 · RUNS 38", font(FONT_SANS, 22), WHITE, anchor="mm")
    text(d, (640, y + 92), "PRESS R — INSTANT RESTART", font(FONT_SANS, 22), GREEN, anchor="mm")
    return img


def well():
    img = background()
    d = ImageDraw.Draw(img, "RGBA")
    draw_planets(img, d)
    draw_shards(img, d)
    draw_boss(img, d)
    draw_well(img, d, 880, 380)
    # Rocks being dragged into the well.
    for (x, y, r) in [(830, 350, 14), (920, 420, 16), (860, 330, 12)]:
        glow(img, x, y, r + 10, DANGER, 0.35)
        d.ellipse([x - r, y - r, x + r, y + r], fill=(10, 42, 51, 255),
                  outline=DANGER, width=2)
    draw_comet(img, d, 640, 300, 12)
    text(d, (880, 300), "WELL CRUSH +200", font(FONT_SANS, 18), AMBER, anchor="mb")
    draw_hud(d)
    headline(d, "GRAVITY WELL!", "DROP IT — HARVEST — STAY CLEAR")
    return img


SHOTS = [("01-cover.jpg", cover), ("02-pick.jpg", pick),
         ("03-gameover.jpg", gameover), ("04-well.jpg", well)]


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--out", default=os.path.join(ROOT, "shots"))
    args = ap.parse_args()
    os.makedirs(args.out, exist_ok=True)
    repo_mode = os.path.abspath(args.out) == os.path.join(ROOT, "shots")
    manifest = {"seed": SEED, "shots": []}
    for name, fn in SHOTS:
        img = fn().convert("RGB")
        path = os.path.join(args.out, name)
        img.save(path, "JPEG", quality=82, optimize=True)
        size = os.path.getsize(path)
        sha = hashlib.sha256(open(path, "rb").read()).hexdigest()
        print(f"{name}: {size} B sha {sha[:8]}")
        manifest["shots"].append({
            "file": name, "width": 1280, "height": 720,
            "bytes": size, "sha256": sha, "saveState": dict(SAVE),
        })
    if repo_mode:
        with open(os.path.join(ROOT, "render-manifest.json"), "w") as f:
            json.dump(manifest, f, indent=2)
        # Refresh dossier.json shot hashes.
        subprocess.run(["node", os.path.join(ROOT, "tools", "dossier.mjs")],
                       check=False)
        print("manifest + dossier refreshed")


if __name__ == "__main__":
    main()
