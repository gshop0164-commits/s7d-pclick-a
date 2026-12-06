# The Clockmaker's Attic

[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/gshop0164-commits/s7d-pclick-a/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/gshop0164-commits/s7d-pclick-a/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

Milo the old clockmaker has one night left: the grandfather clock in his
attic workshop must chime again before midnight, or his grandfather's
promise breaks. A painted point-and-click adventure — warm lamplight,
moonlit snow, a workbench full of gears — built entirely from canvas
painting and synthesised WebAudio sound. No images, no audio files, no
network requests.

## How to play

1. **Oil the clock.** Select the oil can in the inventory strip, then
   click the Grandfather Clock (or press `1`, then `Enter`). The gears
   start turning again.
2. **Wind it with the brass key.** Select the brass key, then click the
   clock again (or press `1`, then `Enter`). The clock strikes twelve —
   you win.
3. The workbench drawer hides grandfather's note, and the dusty window
   is worth a look. Using the key before the oil only grinds the gears.

## Controls

- **Mouse:** click a hotspot to use the selected inventory item on it;
  click an inventory slot to select that item.
- **Keyboard:** `1` / `2` / `3` select the clock, drawer or window;
  `Tab` cycles hotspots; `Enter` uses the selected item on the selected
  hotspot; `R` restarts.

## Run it

```sh
node serve.ts --port 8911
# open http://localhost:8911
```

Deterministic screenshots: `?shot=start|play|end&seed=1`.

## Files

- `game/src/config.js` — layout, palette, hotspots, inventory
- `game/src/state.js` — game state and the puzzle rules
- `game/src/render.js` — the painted attic, Milo, clock, HUD
- `game/src/input.js` — mouse and keyboard input
- `game/src/audio.js` — synthesised WebAudio sounds
- `game/src/shots.js` — the deterministic screenshot scenes
- `game/src/main.js` — boot and the game loop
