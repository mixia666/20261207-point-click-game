// input.js — mouse, touch and keyboard, translated into game intentions.
// One job: read the pointer and keys, and call the game — never decide rules.

import { VIEW_W, VIEW_H, INVENTORY_Y, DIALOGUE_Y } from './config.js';
import { visibleHotspots } from './scenes.js';

/** Wire the canvas and keys up to a game object (see main.js). */
export function bindInput(canvas, game) {
  // The canvas is 1280x720 inside; the page may scale it, so map the
  // pointer back into game coordinates before the game ever sees it.
  const toGame = (event) => {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * VIEW_W,
      y: ((event.clientY - rect.top) / rect.height) * VIEW_H,
    };
  };

  canvas.addEventListener('pointermove', (event) => {
    game.onHover(toGame(event));
  });

  canvas.addEventListener('pointerdown', (event) => {
    game.onClick(toGame(event));
  });

  canvas.addEventListener('keydown', (event) => {
    if (event.key === 'Tab') {
      event.preventDefault();
      game.cycleFocus(event.shiftKey ? -1 : 1);
    } else if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      game.activateFocused();
    } else if (event.key === 'Escape') {
      game.onEscape();
    } else if (/^[1-9]$/.test(event.key)) {
      game.selectInventory(Number(event.key) - 1);
    }
  });

  // The canvas must be focusable for the keys to reach it.
  canvas.setAttribute('tabindex', '0');
}

/** Which hotspot, if any, is under the point (with a little slack)? */
export function hotspotAt(state, x, y) {
  let best = null;
  let bestD = Infinity;
  for (const h of visibleHotspots(state)) {
    const d = Math.hypot(h.x - x, h.y - y);
    if (d <= h.r + 14 && d < bestD) {
      best = h;
      bestD = d;
    }
  }
  return best;
}

/** Which inventory slot, if any, is under the point? */
export function inventorySlotAt(state, x, y) {
  if (y < INVENTORY_Y + 10 || y > INVENTORY_Y + 70) return -1;
  const i = Math.floor((x - 120) / 76);
  if (i < 0 || i >= state.inventory.length) return -1;
  return i;
}

/** Is the point inside the dialogue bar? */
export function inDialogueBar(x, y) {
  return y >= DIALOGUE_Y && y < DIALOGUE_Y + 74;
}
