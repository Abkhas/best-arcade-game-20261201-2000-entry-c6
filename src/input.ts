// src/input.ts — VOIDSLING VII controls.
// Arrow keys / WASD steer, [B] BURST, [O] ORBIT LOCK, [G] GRAVITY WELL,
// [R] instant restart. Controls answer in the same frame.

export interface Input {
  left: boolean;
  right: boolean;
  up: boolean;
  down: boolean;
  thrust: boolean;
  burst: boolean;
  orbitLock: boolean;
  well: boolean;
  restart: boolean;
}

export function createInput(): Input {
  return {
    left: false,
    right: false,
    up: false,
    down: false,
    thrust: false,
    burst: false,
    orbitLock: false,
    well: false,
    restart: false,
  };
}

const KEYMAP: Record<string, keyof Input> = {
  ArrowLeft: 'left',
  KeyA: 'left',
  ArrowRight: 'right',
  KeyD: 'right',
  ArrowUp: 'up',
  KeyW: 'up',
  ArrowDown: 'down',
  KeyS: 'down',
  Space: 'thrust',
  KeyB: 'burst',
  KeyO: 'orbitLock',
  KeyG: 'well',
  KeyR: 'restart',
};

export function attachInput(input: Input): () => void {
  if (typeof window === 'undefined') return () => undefined;
  const down = (e: KeyboardEvent) => {
    const field = KEYMAP[e.code];
    if (field) {
      input[field] = true;
      e.preventDefault();
    }
  };
  const up = (e: KeyboardEvent) => {
    const field = KEYMAP[e.code];
    if (field) input[field] = false;
  };
  window.addEventListener('keydown', down);
  window.addEventListener('keyup', up);
  return () => {
    window.removeEventListener('keydown', down);
    window.removeEventListener('keyup', up);
  };
}

export function consumePress(input: Input, field: 'burst' | 'orbitLock' | 'well' | 'restart'): boolean {
  if (input[field]) {
    input[field] = false;
    return true;
  }
  return false;
}
