// The Clockmaker's Attic — the whole game state and its rules.
// Milo must oil the grandfather clock, then wind it with the brass key
// before midnight. The drawer and the window only talk back: they are
// there to be read, not to be solved.
import {
  HOTSPOT_CLOCK,
  HOTSPOT_DRAWER,
  HOTSPOT_WINDOW,
  ITEM_KEY,
  ITEM_OIL,
} from './config.js';

export const PHASE_PLAY = 'play';
export const PHASE_WON = 'won';

/** A tiny deterministic random source, so the painted speckles never move. */
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Fresh state for a new game. */
export function createState(seed) {
  const rand = mulberry32(seed);
  // Fixed speckle field for the painted walls and floor: same seed, same dust.
  const speckles = [];
  for (let i = 0; i < 260; i += 1) {
    speckles.push({
      x: rand() * 1280,
      y: rand() * 800,
      r: 0.6 + rand() * 2.2,
      a: 0.04 + rand() * 0.10,
      warm: rand() > 0.5,
    });
  }
  return {
    seed,
    speckles,
    phase: PHASE_PLAY,
    oiled: false,
    // Seconds the gears have been spinning since the oil went on.
    gearSpin: 0,
    selectedItem: ITEM_OIL,
    selectedHotspot: HOTSPOT_CLOCK,
    hoveredHotspot: null,
    mouse: { x: -1, y: -1 },
    // Milo remembers what the player has already heard.
    drawerOpened: false,
    windowLooked: false,
    keyTriedDry: false,
    speaker: 'Milo',
    line: 'Eleven forty-seven. The old clock must chime before midnight, or grandfather\'s promise breaks.',
    // Seconds since the game started; drives the idle animation.
    time: 0,
    // One-shot chime burst for the win fanfare.
    chimeAt: -1,
  };
}

/** The dialogue shown when a hotspot is used with no item, or just looked at. */
function lookLine(state, hotspotId) {
  if (hotspotId === HOTSPOT_CLOCK) {
    if (state.phase === PHASE_WON) return 'It chimes! Midnight, right on time. Grandfather would be proud.';
    if (state.oiled) return 'The gears turn smooth as honey now. It only needs the brass key.';
    return 'The hands are stuck at eleven forty-seven. The gears inside are dry as old bone.';
  }
  if (hotspotId === HOTSPOT_DRAWER) {
    if (!state.drawerOpened) return 'A folded note: "Oil first, then the key. Never the key first." — Grandfather';
    return 'Only the note, and the smell of machine oil and cedar.';
  }
  return 'Snow on the rooftops, and the moon doing its slow rounds. Midnight is coming, Milo.';
}

/**
 * Use the selected inventory item on a hotspot.
 * Returns 'oil' | 'wind' | 'blocked' | 'look' | 'none' so the caller can
 * play the matching sound.
 */
export function useOn(state, hotspotId) {
  if (state.phase === PHASE_WON) return 'none';
  if (hotspotId === HOTSPOT_CLOCK) {
    if (state.selectedItem === ITEM_OIL) {
      if (state.oiled) {
        state.line = 'Already oiled — the gears gleam. Now the key.';
        return 'look';
      }
      state.oiled = true;
      state.gearSpin = 0.001;
      state.line = 'Oil sinks into the gears... listen — they are turning again!';
      return 'oil';
    }
    if (state.selectedItem === ITEM_KEY) {
      if (!state.oiled) {
        state.keyTriedDry = true;
        state.line = 'The key grinds and sticks. The gears are too dry — oil them first.';
        return 'blocked';
      }
      state.phase = PHASE_WON;
      state.chimeAt = state.time;
      state.line = 'The clock strikes twelve — deep, golden, right on time!';
      return 'wind';
    }
  }
  if (hotspotId === HOTSPOT_DRAWER) {
    if (!state.drawerOpened) {
      state.drawerOpened = true;
      state.line = 'A folded note: "Oil first, then the key. Never the key first." — Grandfather';
    } else {
      state.line = 'Only the note, and the smell of machine oil and cedar.';
    }
    return 'look';
  }
  if (hotspotId === HOTSPOT_WINDOW) {
    if (!state.windowLooked) {
      state.windowLooked = true;
      state.line = 'Snow on the rooftops, and the moon doing its slow rounds. Midnight is coming, Milo.';
    } else {
      state.line = 'Still snowing. Still midnight, coming all the same.';
    }
    return 'look';
  }
  return 'none';
}

/** Just look at a hotspot: a line, no puzzle progress. */
export function lookAt(state, hotspotId) {
  state.line = lookLine(state, hotspotId);
  state.selectedHotspot = hotspotId;
}

/** Advance clocks and the gear spin. `dt` is seconds. */
export function advance(state, dt) {
  state.time += dt;
  if (state.oiled && state.gearSpin > 0 && state.gearSpin < 999) {
    state.gearSpin += dt;
  }
}

/** The gears are visibly turning right now. */
export function gearsTurning(state) {
  return state.oiled && state.phase === PHASE_PLAY;
}

/** The clock face time, as a string: stuck at 11:47 until the win. */
export function clockTime(state) {
  return state.phase === PHASE_WON ? '12:00' : '11:47';
}
