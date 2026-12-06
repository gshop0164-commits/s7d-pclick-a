// The Clockmaker's Attic — boot and the one loop.
// Milo must oil the grandfather clock and wind it with the brass key
// before midnight. Click a hotspot (or press 1/2/3, Tab, Enter) and use
// the selected inventory item on it.
//
// ?seed=N fixes the painted dust. ?shot=start|play|end (with &seed=N)
// stages that scene instead of running the loop, paints it twice and
// sets window.__shotReady for a screenshot.
import { STAGE } from './config.js';
import {
  advance,
  createState,
  lookAt,
  PHASE_WON,
  useOn,
} from './state.js';
import { createAudio } from './audio.js';
import { ACTION_RESTART, ACTION_SELECT_NEXT, ACTION_USE, createInput } from './input.js';
import { cursorFor, drawScene, winButtonAt } from './render.js';
import { stageShot } from './shots.js';

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const ctx = canvas.getContext('2d');

function fitCanvas() {
  const scale = Math.min(window.innerWidth / STAGE.width, window.innerHeight / STAGE.height);
  canvas.style.width = `${Math.floor(STAGE.width * scale)}px`;
  canvas.style.height = `${Math.floor(STAGE.height * scale)}px`;
}
window.addEventListener('resize', fitCanvas);
fitCanvas();

function runShot(name) {
  const { state, time } = stageShot(name, seed);
  let painted = 0;
  function paint() {
    drawScene(ctx, state, time);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  const audio = createAudio();
  let state = createState(seed);
  const input = createInput(canvas, {
    onHover(id) {
      state.hoveredHotspot = id;
      canvas.style.cursor = cursorFor(state);
    },
    onSelectHotspot(id) {
      state.selectedHotspot = id;
      lookAt(state, id);
      audio.click();
      announce(state.line);
    },
    onSelectItem(id) {
      state.selectedItem = id;
      audio.click();
    },
    onUseHotspot(id) {
      state.selectedHotspot = id;
      const result = useOn(state, id);
      if (result === 'oil') audio.oil();
      else if (result === 'wind') audio.chime();
      else if (result === 'blocked') audio.blocked();
      else if (result === 'look') audio.click();
      announce(state.line);
    },
    onWinClick(x, y) {
      if (state.phase === PHASE_WON && winButtonAt(x, y)) {
        state = createState(seed);
        announce('A new night in the attic. The clock waits.');
        return true;
      }
      return false;
    },
  });

  function announce(message) {
    status.textContent = message;
  }

  function cycleHotspot() {
    const ids = ['clock', 'drawer', 'window'];
    const next = ids[(ids.indexOf(state.selectedHotspot) + 1) % ids.length];
    state.selectedHotspot = next;
    lookAt(state, next);
    audio.click();
    announce(state.line);
  }

  let last = performance.now();
  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min((now - last) / 1000, 0.25);
    last = now;
    const actions = input.takeActions();
    if (actions & ACTION_RESTART) {
      state = createState(seed);
      announce('A new night in the attic. The clock waits.');
    } else if (actions & ACTION_SELECT_NEXT) {
      cycleHotspot();
    } else if (actions & ACTION_USE) {
      const result = useOn(state, state.selectedHotspot);
      if (result === 'oil') audio.oil();
      else if (result === 'wind') audio.chime();
      else if (result === 'blocked') audio.blocked();
      else if (result === 'look') audio.click();
      announce(state.line);
    }
    advance(state, dt);
    drawScene(ctx, state, state.time);
  }

  announce('The Clockmaker\'s Attic. Click a hotspot, or press 1, 2 or 3, then Enter to use it.');
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
