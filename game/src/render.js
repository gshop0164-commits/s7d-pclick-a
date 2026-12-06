// The Clockmaker's Attic — every pixel is painted here on one canvas.
// Warm lamp gradients, layered translucent brush strokes, dust speckles
// and soft shadows: no flat fills, no loaded images.
import {
  DIALOG,
  HOTSPOTS,
  HOTSPOT_CLOCK,
  HOTSPOT_DRAWER,
  HOTSPOT_WINDOW,
  IDLE_PERIOD,
  INVENTORY,
  ITEMS,
  ITEM_KEY,
  ITEM_OIL,
  PALETTE,
  STAGE,
  TITLE,
} from './config.js';
import { clockTime, gearsTurning, PHASE_WON } from './state.js';

const TAU = Math.PI * 2;

/** One soft brush stroke: a translucent ellipse, slightly rotated. */
function brush(ctx, x, y, rx, ry, color, alpha, rot) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(0, 0, rx, ry, 0, 0, TAU);
  ctx.fill();
  ctx.restore();
}

/** A soft radial glow centred at (x, y). */
function glow(ctx, x, y, r, color) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
}

/** Rounded rectangle path, for panels and buttons. */
function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

/** The attic room: walls, beams, floorboards, lamp and moonlight. */
function paintRoom(ctx, state) {
  // Wall: warm vertical gradient with horizontal brush banding.
  const wall = ctx.createLinearGradient(0, 0, 0, 620);
  wall.addColorStop(0, PALETTE.wallTop);
  wall.addColorStop(1, PALETTE.wallBottom);
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, STAGE.width, 620);
  for (let i = 0; i < 14; i += 1) {
    brush(ctx, 90 + i * 92, 40 + (i % 4) * 130, 130, 26, i % 2 ? '#7d5a38' : '#3a2718', 0.10, (i % 3 - 1) * 0.06);
  }
  // Roof beams slanting in from the top corners.
  ctx.fillStyle = PALETTE.beam;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(430, 0);
  ctx.lineTo(180, 190);
  ctx.lineTo(0, 190);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(1280, 0);
  ctx.lineTo(850, 0);
  ctx.lineTo(1100, 190);
  ctx.lineTo(1280, 190);
  ctx.closePath();
  ctx.fill();
  brush(ctx, 215, 90, 190, 16, '#5a3d24', 0.35, -0.42);
  brush(ctx, 1065, 90, 190, 16, '#5a3d24', 0.35, 0.42);

  // Floorboards with gaps and warm wear.
  const floor = ctx.createLinearGradient(0, 560, 0, 800);
  floor.addColorStop(0, PALETTE.floorTop);
  floor.addColorStop(1, PALETTE.floorBottom);
  ctx.fillStyle = floor;
  ctx.fillRect(0, 560, STAGE.width, 240);
  for (let i = 0; i < 9; i += 1) {
    const y = 566 + i * 26;
    ctx.fillStyle = 'rgba(20,10,4,0.55)';
    ctx.fillRect(0, y, STAGE.width, 3);
    brush(ctx, 200 + (i % 3) * 380, y + 13, 170, 8, '#8a6136', 0.12, 0);
  }

  // Moonlight through the window, lamplight over the bench.
  glow(ctx, 187, 191, 260, PALETTE.moonGlow);
  glow(ctx, 240, 520, 300, PALETTE.lampGlow);

  // Dust speckles, fixed by the state's seed.
  for (const s of state.speckles) {
    ctx.globalAlpha = s.a;
    ctx.fillStyle = s.warm ? '#ffd9a0' : '#bcd2ff';
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.r, 0, TAU);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

/** The round dusty window with a moon and rooftops. */
function paintWindow(ctx, state, t) {
  const cx = 187;
  const cy = 191;
  // Frame.
  ctx.fillStyle = '#2a1a0c';
  ctx.beginPath();
  ctx.arc(cx, cy, 98, 0, TAU);
  ctx.fill();
  // Night sky, painted in bands.
  const sky = ctx.createLinearGradient(cx, cy - 88, cx, cy + 88);
  sky.addColorStop(0, '#1c2f55');
  sky.addColorStop(0.6, '#2c4a75');
  sky.addColorStop(1, '#4a6a96');
  ctx.fillStyle = sky;
  ctx.beginPath();
  ctx.arc(cx, cy, 86, 0, TAU);
  ctx.fill();
  // Moon with a soft halo.
  glow(ctx, cx + 34, cy - 34, 52, 'rgba(235,240,255,0.5)');
  ctx.fillStyle = '#eef2ff';
  ctx.beginPath();
  ctx.arc(cx + 34, cy - 34, 22, 0, TAU);
  ctx.fill();
  brush(ctx, cx + 28, cy - 38, 6, 4, '#c9d4ea', 0.7, 0.4);
  // Rooftops and drifting snow.
  ctx.fillStyle = '#141c2e';
  ctx.beginPath();
  ctx.moveTo(cx - 86, cy + 86);
  ctx.lineTo(cx - 86, cy + 52);
  ctx.lineTo(cx - 30, cy + 22);
  ctx.lineTo(cx + 20, cy + 52);
  ctx.lineTo(cx + 52, cy + 30);
  ctx.lineTo(cx + 86, cy + 58);
  ctx.lineTo(cx + 86, cy + 86);
  ctx.closePath();
  ctx.fill();
  for (let i = 0; i < 12; i += 1) {
    const sx = cx - 70 + ((i * 37 + t * 12) % 150);
    const sy = cy - 60 + ((i * 53 + t * 26) % 130);
    ctx.globalAlpha = 0.75;
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(sx, sy, 1.8, 0, TAU);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  // Cross mullions and dust.
  ctx.strokeStyle = '#2a1a0c';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(cx - 86, cy);
  ctx.lineTo(cx + 86, cy);
  ctx.moveTo(cx, cy - 86);
  ctx.lineTo(cx, cy + 86);
  ctx.stroke();
  brush(ctx, cx - 40, cy + 30, 46, 14, '#cbb894', 0.12, 0.3);
  brush(ctx, cx + 44, cy - 10, 34, 10, '#cbb894', 0.10, -0.5);
}

/** Milo, the old clockmaker: apron, white beard, cap, breathing idle. */
function paintMilo(ctx, state, t) {
  const breathe = Math.sin((t / IDLE_PERIOD) * TAU);
  const nod = Math.sin((t / IDLE_PERIOD) * TAU * 0.5) * 2;
  const x = 560;
  const y = 596;
  ctx.save();
  ctx.translate(x, y + breathe * 1.5);
  // Soft shadow.
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath();
  ctx.ellipse(0, 4, 62, 12, 0, 0, TAU);
  ctx.fill();
  // Coat: deep green, painted in layered strokes.
  const coat = ctx.createLinearGradient(0, -150, 0, 0);
  coat.addColorStop(0, '#3d5a3a');
  coat.addColorStop(1, '#243b24');
  ctx.fillStyle = coat;
  ctx.beginPath();
  ctx.moveTo(-46, 0);
  ctx.quadraticCurveTo(-58, -90, -34, -138);
  ctx.lineTo(34, -138);
  ctx.quadraticCurveTo(58, -90, 46, 0);
  ctx.closePath();
  ctx.fill();
  brush(ctx, -18, -70, 22, 34, '#577a52', 0.35, 0.15);
  brush(ctx, 20, -100, 18, 28, '#2a4429', 0.4, -0.1);
  // Apron.
  ctx.fillStyle = '#8a6d4a';
  ctx.beginPath();
  ctx.moveTo(-30, -132);
  ctx.lineTo(30, -132);
  ctx.lineTo(36, -18);
  ctx.lineTo(-36, -18);
  ctx.closePath();
  ctx.fill();
  brush(ctx, 0, -80, 24, 40, '#a8875e', 0.3, 0);
  // Arms: one resting, one holding a small gear.
  ctx.strokeStyle = '#2c4630';
  ctx.lineWidth = 17;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-32, -122);
  ctx.quadraticCurveTo(-58, -88, -44, -52);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(32, -122);
  ctx.quadraticCurveTo(56, -92, 42, -58);
  ctx.stroke();
  // The little brass gear in his hand.
  ctx.save();
  ctx.translate(46, -52);
  ctx.rotate(t * 0.4);
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath();
  ctx.arc(0, 0, 11, 0, TAU);
  ctx.fill();
  for (let i = 0; i < 8; i += 1) {
    ctx.rotate(TAU / 8);
    ctx.fillRect(-2, -17, 4, 8);
  }
  ctx.fillStyle = '#6b5210';
  ctx.beginPath();
  ctx.arc(0, 0, 4, 0, TAU);
  ctx.fill();
  ctx.restore();
  // Head, nodding gently.
  ctx.save();
  ctx.translate(0, -152 + nod);
  ctx.fillStyle = '#e8b98d';
  ctx.beginPath();
  ctx.arc(0, 0, 27, 0, TAU);
  ctx.fill();
  brush(ctx, -8, -12, 12, 7, '#f2cba4', 0.5, 0);
  // White beard.
  ctx.fillStyle = '#e9e4d8';
  ctx.beginPath();
  ctx.moveTo(-24, 2);
  ctx.quadraticCurveTo(-26, 34, 0, 44);
  ctx.quadraticCurveTo(26, 34, 24, 2);
  ctx.quadraticCurveTo(12, 12, 0, 12);
  ctx.quadraticCurveTo(-12, 12, -24, 2);
  ctx.closePath();
  ctx.fill();
  brush(ctx, -10, 26, 10, 8, '#ffffff', 0.5, 0.2);
  // Moustache, eyes, brows.
  ctx.fillStyle = '#f4efe2';
  ctx.beginPath();
  ctx.ellipse(-8, 6, 9, 4, -0.2, 0, TAU);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(8, 6, 9, 4, 0.2, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#241608';
  ctx.beginPath();
  ctx.arc(-10, -6, 2.4, 0, TAU);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(10, -6, 2.4, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = '#e9e4d8';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-16, -13);
  ctx.lineTo(-5, -11);
  ctx.moveTo(5, -11);
  ctx.lineTo(16, -13);
  ctx.stroke();
  // Flat cap.
  ctx.fillStyle = '#4a3220';
  ctx.beginPath();
  ctx.moveTo(-28, -12);
  ctx.quadraticCurveTo(-26, -34, 0, -34);
  ctx.quadraticCurveTo(26, -34, 28, -12);
  ctx.quadraticCurveTo(0, -20, -28, -12);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(-30, -14, 60, 5);
  ctx.restore();
  ctx.restore();
}

/** The workbench with its drawer, lamp, tools and scattered gears. */
function paintBench(ctx, state, t) {
  // Bench top and legs.
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(70, 468, 320, 18);
  brush(ctx, 230, 476, 150, 7, '#7a5230', 0.35, 0);
  ctx.fillRect(84, 486, 16, 108);
  ctx.fillRect(360, 486, 16, 108);
  // The drawer, slightly open once Milo has read the note.
  const open = state.drawerOpened ? 14 : 0;
  ctx.fillStyle = '#5d3d22';
  ctx.fillRect(120, 494, 200, 62);
  ctx.strokeStyle = '#2e1c0e';
  ctx.lineWidth = 3;
  ctx.strokeRect(120, 494, 200, 62);
  ctx.fillStyle = '#6e4a28';
  ctx.fillRect(120, 494 + open, 200, 10);
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath();
  ctx.arc(220, 525 + open, 7, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = PALETTE.brassDark;
  ctx.lineWidth = 2;
  ctx.stroke();
  // Lamp: brass stem, warm shade, flickering glow.
  const flicker = 0.85 + Math.sin(t * 7) * 0.05 + Math.sin(t * 13) * 0.04;
  glow(ctx, 330, 420, 120 * flicker, PALETTE.lampGlow);
  ctx.strokeStyle = PALETTE.brassDark;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(330, 468);
  ctx.lineTo(330, 408);
  ctx.stroke();
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath();
  ctx.moveTo(306, 410);
  ctx.lineTo(354, 410);
  ctx.lineTo(344, 378);
  ctx.lineTo(316, 378);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#ffe9a8';
  ctx.beginPath();
  ctx.ellipse(330, 412, 16, 5, 0, 0, TAU);
  ctx.fill();
  // Scattered gears and a screwdriver on the bench.
  const gearSpots = [[150, 452, 12], [196, 458, 9], [268, 450, 13]];
  for (const [gx, gy, gr] of gearSpots) {
    ctx.save();
    ctx.translate(gx, gy);
    ctx.fillStyle = PALETTE.brass;
    ctx.beginPath();
    ctx.arc(0, 0, gr, 0, TAU);
    ctx.fill();
    for (let i = 0; i < 8; i += 1) {
      ctx.rotate(TAU / 8);
      ctx.fillRect(-2, -gr - 5, 4, 6);
    }
    ctx.fillStyle = '#6b5210';
    ctx.beginPath();
    ctx.arc(0, 0, gr * 0.35, 0, TAU);
    ctx.fill();
    ctx.restore();
  }
  ctx.strokeStyle = '#7a2e1d';
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(240, 462);
  ctx.lineTo(286, 462);
  ctx.stroke();
}

/** The grandfather clock: case, face, pendulum and visible gears. */
function paintClock(ctx, state, t) {
  const x = 872;
  const y = 150;
  const w = 220;
  const h = 452;
  // Soft shadow and case.
  ctx.fillStyle = 'rgba(0,0,0,0.4)';
  ctx.beginPath();
  ctx.ellipse(x + w / 2 + 8, y + h + 4, w / 2 + 8, 12, 0, 0, TAU);
  ctx.fill();
  const caseGrad = ctx.createLinearGradient(x, y, x + w, y);
  caseGrad.addColorStop(0, '#5d3a1e');
  caseGrad.addColorStop(0.5, '#7d5228');
  caseGrad.addColorStop(1, '#4a2c14');
  ctx.fillStyle = caseGrad;
  roundRect(ctx, x, y, w, h, 14);
  ctx.fill();
  brush(ctx, x + 40, y + 240, 30, 180, '#8a6136', 0.3, 0);
  brush(ctx, x + w - 40, y + 240, 30, 180, '#3a2210', 0.3, 0);
  // Hood and face.
  ctx.fillStyle = '#3a2210';
  roundRect(ctx, x + 14, y + 12, w - 28, 150, 10);
  ctx.fill();
  const face = ctx.createRadialGradient(x + w / 2, y + 87, 8, x + w / 2, y + 87, 66);
  face.addColorStop(0, '#fdf6df');
  face.addColorStop(1, '#d9c48f');
  ctx.fillStyle = face;
  ctx.beginPath();
  ctx.arc(x + w / 2, y + 87, 62, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = PALETTE.brassDark;
  ctx.lineWidth = 4;
  ctx.stroke();
  // Numerals as painted ticks and dots.
  for (let i = 0; i < 12; i += 1) {
    const a = (i / 12) * TAU - Math.PI / 2;
    const inner = i % 3 === 0 ? 48 : 54;
    ctx.strokeStyle = '#3a2c12';
    ctx.lineWidth = i % 3 === 0 ? 4 : 2;
    ctx.beginPath();
    ctx.moveTo(x + w / 2 + Math.cos(a) * inner, y + 87 + Math.sin(a) * inner);
    ctx.lineTo(x + w / 2 + Math.cos(a) * 58, y + 87 + Math.sin(a) * 58);
    ctx.stroke();
  }
  // Hands: stuck at 11:47, or at 12:00 once it chimes.
  const won = state.phase === PHASE_WON;
  const hourA = (won ? 0 : ((11 + 47 / 60) / 12) * TAU) - Math.PI / 2;
  const minA = (won ? 0 : (47 / 60) * TAU) - Math.PI / 2;
  ctx.strokeStyle = '#241608';
  ctx.lineCap = 'round';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(x + w / 2, y + 87);
  ctx.lineTo(x + w / 2 + Math.cos(hourA) * 32, y + 87 + Math.sin(hourA) * 32);
  ctx.stroke();
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(x + w / 2, y + 87);
  ctx.lineTo(x + w / 2 + Math.cos(minA) * 50, y + 87 + Math.sin(minA) * 50);
  ctx.stroke();
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath();
  ctx.arc(x + w / 2, y + 87, 5, 0, TAU);
  ctx.fill();
  // Glass door over the pendulum and gears.
  ctx.fillStyle = 'rgba(20,14,6,0.55)';
  roundRect(ctx, x + 22, y + 180, w - 44, h - 200, 8);
  ctx.fill();
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 3;
  roundRect(ctx, x + 22, y + 180, w - 44, h - 200, 8);
  ctx.stroke();
  // Visible gears behind the glass.
  const turning = gearsTurning(state);
  const spin = turning ? state.time * 1.6 : 0;
  const gearDefs = [
    { gx: x + 70, gy: y + 240, r: 26, dir: 1 },
    { gx: x + 148, gy: y + 262, r: 20, dir: -1 },
    { gx: x + 104, gy: y + 320, r: 30, dir: 1 },
  ];
  for (const g of gearDefs) {
    ctx.save();
    ctx.translate(g.gx, g.gy);
    ctx.rotate(spin * g.dir);
    ctx.fillStyle = turning ? PALETTE.brass : '#7a6a3a';
    ctx.beginPath();
    ctx.arc(0, 0, g.r, 0, TAU);
    ctx.fill();
    for (let i = 0; i < 8; i += 1) {
      ctx.rotate(TAU / 8);
      ctx.fillRect(-2.5, -g.r - 6, 5, 8);
    }
    ctx.fillStyle = '#4a3a14';
    ctx.beginPath();
    ctx.arc(0, 0, g.r * 0.3, 0, TAU);
    ctx.fill();
    ctx.restore();
  }
  // Pendulum, swinging once the gears turn.
  const swing = turning ? Math.sin(state.time * 2.2) * 0.35 : 0;
  ctx.save();
  ctx.translate(x + w / 2, y + 200);
  ctx.rotate(swing);
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, 210);
  ctx.stroke();
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath();
  ctx.arc(0, 214, 22, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#8a6d1f';
  ctx.beginPath();
  ctx.arc(0, 214, 14, 0, TAU);
  ctx.fill();
  ctx.restore();
  // Chime burst on the win: golden rings from the hood.
  if (won) {
    const age = state.time - state.chimeAt;
    for (let i = 0; i < 3; i += 1) {
      const p = ((age * 0.5 + i / 3) % 1);
      ctx.globalAlpha = 0.8 * (1 - p);
      ctx.strokeStyle = '#ffd76a';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(x + w / 2, y + 60, 20 + p * 130, 0, TAU);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }
}

/** Pulsing hotspot marker: glow ring, key number and label. */
function paintHotspot(ctx, state, hs, t) {
  const active = state.selectedHotspot === hs.id;
  const hovered = state.hoveredHotspot === hs.id;
  const pulse = 0.55 + Math.sin(t * 3) * 0.3;
  const cx = hs.x + hs.w / 2;
  const cy = hs.y + 14;
  // Glow ring.
  ctx.globalAlpha = active || hovered ? 0.9 : pulse * 0.7;
  ctx.strokeStyle = active ? PALETTE.selected : PALETTE.hotspot;
  ctx.lineWidth = active ? 4 : 3;
  ctx.beginPath();
  ctx.arc(cx, cy, 17 + Math.sin(t * 3) * 2, 0, TAU);
  ctx.stroke();
  ctx.globalAlpha = 1;
  // Key number badge.
  ctx.fillStyle = active ? PALETTE.selected : 'rgba(20,12,6,0.85)';
  ctx.beginPath();
  ctx.arc(cx, cy, 14, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = PALETTE.hotspot;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = active ? '#241608' : PALETTE.hotspot;
  ctx.font = 'bold 15px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(hs.key, cx, cy + 1);
  // Label pill under the ring.
  ctx.font = 'bold 15px Georgia, serif';
  const labelW = ctx.measureText(hs.label).width + 22;
  const lx = cx - labelW / 2;
  const ly = cy + 24;
  ctx.fillStyle = 'rgba(20,12,6,0.82)';
  roundRect(ctx, lx, ly, labelW, 26, 13);
  ctx.fill();
  ctx.strokeStyle = active ? PALETTE.selected : 'rgba(255,215,106,0.6)';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.fillStyle = active ? '#ffe9a8' : '#f5e9d0';
  ctx.fillText(hs.label, cx, ly + 14);
  // Dashed outline of the whole hotspot while selected or hovered.
  if (active || hovered) {
    ctx.save();
    ctx.setLineDash([8, 7]);
    ctx.strokeStyle = active ? PALETTE.selected : 'rgba(255,215,106,0.7)';
    ctx.lineWidth = 2.5;
    roundRect(ctx, hs.x, hs.y, hs.w, hs.h, 12);
    ctx.stroke();
    ctx.restore();
  }
}

/** One inventory slot: painted icon, name, selected ring. */
function paintItemIcon(ctx, item, x, y, size, selected) {
  const cx = x + size / 2;
  const cy = y + size / 2;
  ctx.save();
  if (item.id === ITEM_OIL) {
    // Oil can: brass body, spout, handle.
    ctx.fillStyle = PALETTE.brass;
    roundRect(ctx, cx - 16, cy - 6, 32, 26, 6);
    ctx.fill();
    ctx.fillStyle = PALETTE.brassDark;
    ctx.beginPath();
    ctx.moveTo(cx + 14, cy - 2);
    ctx.lineTo(cx + 26, cy - 16);
    ctx.lineTo(cx + 30, cy - 12);
    ctx.lineTo(cx + 18, cy + 4);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = PALETTE.brassDark;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(cx - 16, cy + 2, 9, Math.PI * 0.6, Math.PI * 1.5);
    ctx.stroke();
    ctx.fillStyle = '#6b5210';
    ctx.beginPath();
    ctx.arc(cx, cy - 8, 4, 0, TAU);
    ctx.fill();
    brush(ctx, cx - 6, cy + 4, 10, 5, '#ffe9a8', 0.6, 0);
  } else {
    // Brass key: bow, shaft, teeth.
    ctx.strokeStyle = PALETTE.brass;
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(cx - 12, cy, 10, 0, TAU);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx - 2, cy);
    ctx.lineTo(cx + 22, cy);
    ctx.stroke();
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(cx + 16, cy);
    ctx.lineTo(cx + 16, cy + 10);
    ctx.moveTo(cx + 22, cy);
    ctx.lineTo(cx + 22, cy + 8);
    ctx.stroke();
    brush(ctx, cx - 12, cy - 4, 7, 4, '#ffe9a8', 0.6, 0);
  }
  ctx.restore();
}

/** The dialogue bar and the inventory strip. */
function paintHud(ctx, state) {
  // Dialogue bar.
  ctx.fillStyle = PALETTE.panel;
  roundRect(ctx, DIALOG.x, DIALOG.y, DIALOG.w, DIALOG.h, 12);
  ctx.fill();
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = PALETTE.hotspot;
  ctx.font = 'bold 17px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(state.speaker, DIALOG.x + 22, DIALOG.y + 28);
  ctx.fillStyle = PALETTE.ink;
  ctx.font = '19px Georgia, serif';
  wrapText(ctx, state.line, DIALOG.x + 22, DIALOG.y + 56, DIALOG.w - 44, 25);
  // Hint line, right side.
  ctx.fillStyle = PALETTE.inkDim;
  ctx.font = 'italic 14px Georgia, serif';
  ctx.textAlign = 'right';
  ctx.fillText('Click a hotspot, or press 1 / 2 / 3 — then Enter to use it', DIALOG.x + DIALOG.w - 18, DIALOG.y + 28);

  // Inventory strip.
  ctx.fillStyle = PALETTE.panel;
  roundRect(ctx, INVENTORY.x, INVENTORY.y, INVENTORY.w, INVENTORY.h, 12);
  ctx.fill();
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = PALETTE.hotspot;
  ctx.font = 'bold 16px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('Inventory', INVENTORY.x + 22, INVENTORY.y + 42);
  ITEMS.forEach((item, i) => {
    const sx = INVENTORY.x + 150 + i * 210;
    const sy = INVENTORY.y + 10;
    const selected = state.selectedItem === item.id;
    ctx.fillStyle = selected ? 'rgba(255,215,106,0.22)' : 'rgba(255,255,255,0.05)';
    roundRect(ctx, sx, sy, 190, 48, 10);
    ctx.fill();
    ctx.strokeStyle = selected ? PALETTE.selected : 'rgba(255,215,106,0.4)';
    ctx.lineWidth = selected ? 3 : 1.5;
    ctx.stroke();
    paintItemIcon(ctx, item, sx + 12, sy + 4, 40, selected);
    ctx.fillStyle = selected ? '#ffe9a8' : PALETTE.ink;
    ctx.font = 'bold 17px Georgia, serif';
    ctx.fillText(item.name, sx + 56, sy + 22);
    ctx.fillStyle = PALETTE.inkDim;
    ctx.font = '13px Georgia, serif';
    ctx.fillText(selected ? 'selected — Enter to use' : 'click to select', sx + 56, sy + 40);
  });
  // Puzzle progress, right side of the strip.
  ctx.textAlign = 'right';
  ctx.fillStyle = PALETTE.inkDim;
  ctx.font = '15px Georgia, serif';
  const steps = state.phase === PHASE_WON
    ? 'The clock chimes — midnight, on time!'
    : state.oiled
      ? 'Gears oiled ✓ — now use the brass key on the clock'
      : 'Oil the clock, then wind it with the key';
  ctx.fillText(steps, INVENTORY.x + INVENTORY.w - 22, INVENTORY.y + 42);
  ctx.textAlign = 'left';
}

/** Word-wrap a line of dialogue inside the bar. */
function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
  const words = text.split(' ');
  let line = '';
  let cy = y;
  for (const word of words) {
    const test = line === '' ? word : `${line} ${word}`;
    if (ctx.measureText(test).width > maxWidth && line !== '') {
      ctx.fillText(line, x, cy);
      line = word;
      cy += lineHeight;
    } else {
      line = test;
    }
  }
  ctx.fillText(line, x, cy);
}

/** Title ribbon and the clock reading at the top of the stage. */
function paintTitle(ctx, state) {
  ctx.fillStyle = 'rgba(20,12,6,0.55)';
  ctx.fillRect(0, 0, STAGE.width, 46);
  ctx.fillStyle = PALETTE.ink;
  ctx.font = 'bold 24px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(TITLE, 24, 32);
  ctx.textAlign = 'right';
  ctx.fillStyle = state.phase === PHASE_WON ? '#ffe9a8' : PALETTE.hotspot;
  ctx.font = 'bold 22px Georgia, serif';
  const timeText = state.phase === PHASE_WON
    ? 'Time 12:00 — midnight, right on time!'
    : `Time ${clockTime(state)} — before midnight`;
  ctx.fillText(timeText, STAGE.width - 24, 32);
  ctx.textAlign = 'left';
}

/** The win overlay: the chime, the promise kept, play again. */
function paintWin(ctx, state) {
  ctx.fillStyle = 'rgba(10,6,2,0.55)';
  ctx.fillRect(0, 0, STAGE.width, STAGE.height);
  const bx = 290;
  const by = 220;
  const bw = 700;
  const bh = 300;
  ctx.fillStyle = 'rgba(24,15,7,0.95)';
  roundRect(ctx, bx, by, bw, bh, 18);
  ctx.fill();
  ctx.strokeStyle = PALETTE.hotspot;
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = PALETTE.hotspot;
  ctx.font = 'bold 40px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('The Clock Chimes!', 640, by + 76);
  ctx.fillStyle = PALETTE.ink;
  ctx.font = '21px Georgia, serif';
  ctx.fillText('Twelve golden notes fill the attic.', 640, by + 126);
  ctx.fillText('Grandfather\'s promise is kept — Milo smiles,', 640, by + 158);
  ctx.fillText('and the old clock will keep time again.', 640, by + 190);
  // Play again button.
  const btnX = 490;
  const btnY = by + 216;
  const btnW = 300;
  const btnH = 52;
  ctx.fillStyle = PALETTE.brass;
  roundRect(ctx, btnX, btnY, btnW, btnH, 12);
  ctx.fill();
  ctx.strokeStyle = '#ffe9a8';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#241608';
  ctx.font = 'bold 22px Georgia, serif';
  ctx.fillText('↻  Play again', 640, btnY + 35);
  ctx.textAlign = 'left';
}

/** Cursor hint: the hotspot under the mouse gets a pointer cursor. */
function cursorFor(state) {
  if (state.phase === PHASE_WON) return 'default';
  return state.hoveredHotspot ? 'pointer' : 'default';
}

/** Paint one whole frame. `t` is seconds; shots pass a fixed time. */
export function drawScene(ctx, state, t) {
  ctx.clearRect(0, 0, STAGE.width, STAGE.height);
  paintRoom(ctx, state);
  paintWindow(ctx, state, t);
  paintBench(ctx, state, t);
  paintMilo(ctx, state, t);
  paintClock(ctx, state, t);
  for (const hs of HOTSPOTS) paintHotspot(ctx, state, hs, t);
  paintTitle(ctx, state);
  paintHud(ctx, state);
  if (state.phase === PHASE_WON) paintWin(ctx, state);
}

/** Where each hotspot and inventory slot sits, for hit-testing. */
export function hotspotAt(state, x, y) {
  for (const hs of HOTSPOTS) {
    if (x >= hs.x && x <= hs.x + hs.w && y >= hs.y && y <= hs.y + hs.h) return hs.id;
  }
  return null;
}

export function inventoryAt(x, y) {
  for (let i = 0; i < ITEMS.length; i += 1) {
    const sx = INVENTORY.x + 150 + i * 210;
    const sy = INVENTORY.y + 10;
    if (x >= sx && x <= sx + 190 && y >= sy && y <= sy + 48) return ITEMS[i].id;
  }
  return null;
}

/** The play-again button's box on the win screen. */
export function winButtonAt(x, y) {
  return x >= 490 && x <= 790 && y >= 436 && y <= 488;
}

export { cursorFor };
