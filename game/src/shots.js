// The screenshot scenes behind ?shot=start|play|end&seed=1.
// Each scene sets the real game state to a fixed moment and a fixed
// clock time, so the same seed always gives the same frame: start is
// the attic as Milo finds it, play is mid-puzzle with the gears oiled
// and turning, end is the chime and the win screen.
import { HOTSPOT_CLOCK } from './config.js';
import { createState, PHASE_WON, useOn } from './state.js';

/** Fixed idle time (seconds) each scene is painted at. */
const SHOT_TIME = 1.6;

/**
 * Build the state for the named scene and return the time to paint it at.
 * Any unknown name is the start scene.
 */
export function stageShot(name, seed) {
  const state = createState(seed);
  state.time = SHOT_TIME;
  if (name === 'play') {
    // Mid-puzzle: the oil is on, the gears are turning, the key is next.
    state.selectedItem = 'oil';
    useOn(state, HOTSPOT_CLOCK);
    // Re-select the key after useOn so the strip shows what comes next.
    state.selectedItem = 'key';
    state.line = 'The gears turn smooth as honey now. It only needs the brass key.';
    state.time = SHOT_TIME + 2.0;
    return { state, time: state.time };
  }
  if (name === 'end') {
    // The win: oil, then key, then the chime and the overlay.
    state.selectedItem = 'oil';
    useOn(state, HOTSPOT_CLOCK);
    state.selectedItem = 'key';
    useOn(state, HOTSPOT_CLOCK);
    state.phase = PHASE_WON;
    state.chimeAt = SHOT_TIME;
    state.time = SHOT_TIME + 1.2;
    state.line = 'The clock strikes twelve — deep, golden, right on time!';
    return { state, time: state.time };
  }
  // Start: the attic as Milo finds it, everything visible at once.
  state.selectedHotspot = HOTSPOT_CLOCK;
  state.selectedItem = 'oil';
  state.line = 'Eleven forty-seven. The old clock must chime before midnight, or grandfather\'s promise breaks.';
  return { state, time: SHOT_TIME };
}
