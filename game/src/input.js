// The Clockmaker's Attic — mouse and keyboard input, translated into
// game actions. Clicks hit-test hotspots and inventory slots; keys
// 1/2/3 pick a hotspot, Tab cycles them, Enter uses the picked one.
import { HOTSPOTS, ITEMS } from './config.js';
import { hotspotAt, inventoryAt, winButtonAt } from './render.js';

export const ACTION_USE = 1;
export const ACTION_SELECT_NEXT = 2;
export const ACTION_RESTART = 4;

/**
 * Wire the canvas up. `hooks` carries what the game does with each
 * action: onUseHotspot(id), onSelectHotspot(id), onSelectItem(id),
 * onRestart(), onHover(id|null).
 */
export function createInput(canvas, hooks) {
  let actions = 0;

  function stagePoint(event) {
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    return {
      x: (event.clientX - rect.left) * scaleX,
      y: (event.clientY - rect.top) * scaleY,
    };
  }

  canvas.addEventListener('mousemove', (event) => {
    const p = stagePoint(event);
    const hs = hotspotAt(null, p.x, p.y);
    hooks.onHover(hs);
  });

  canvas.addEventListener('click', (event) => {
    const p = stagePoint(event);
    if (hooks.onWinClick && hooks.onWinClick(p.x, p.y)) return;
    const item = inventoryAt(p.x, p.y);
    if (item) {
      hooks.onSelectItem(item);
      return;
    }
    const hs = hotspotAt(null, p.x, p.y);
    if (hs) hooks.onUseHotspot(hs);
  });

  window.addEventListener('keydown', (event) => {
    if (event.repeat) return;
    const key = event.key;
    if (key === 'Tab') {
      event.preventDefault();
      actions |= ACTION_SELECT_NEXT;
    } else if (key === 'Enter' || key === ' ') {
      event.preventDefault();
      actions |= ACTION_USE;
    } else if (key >= '1' && key <= '3') {
      const hs = HOTSPOTS[Number(key) - 1];
      if (hs) hooks.onSelectHotspot(hs.id);
    } else if (key.toLowerCase() === 'r') {
      actions |= ACTION_RESTART;
    }
  });

  return {
    /** Take and clear the queued actions since the last frame. */
    takeActions() {
      const taken = actions;
      actions = 0;
      return taken;
    },
  };
}

export { HOTSPOTS, ITEMS, winButtonAt };
