// The Clockmaker's Attic — layout, palette and tuning in one place.
// Canvas is a fixed 1280x800 stage; the page scales it to the window.
export const STAGE = { width: 1280, height: 800 };

export const TITLE = "The Clockmaker's Attic";

// Warm attic palette: lamplight amber against cool moonlit blue.
export const PALETTE = {
  wallTop: '#5a3d2b',
  wallBottom: '#2e1f16',
  floorTop: '#6b4a2f',
  floorBottom: '#3a2617',
  beam: '#241608',
  lampGlow: 'rgba(255, 190, 90, 0.55)',
  moonGlow: 'rgba(150, 190, 255, 0.35)',
  brass: '#c9a227',
  brassDark: '#8a6d1f',
  woodDark: '#4a2f1a',
  woodLight: '#7a5230',
  ink: '#f5e9d0',
  inkDim: '#cbb894',
  panel: 'rgba(20, 12, 6, 0.82)',
  panelEdge: '#a67c3d',
  hotspot: '#ffd76a',
  selected: '#ffe9a8',
};

// Hotspot ids, in keyboard order 1 / 2 / 3.
export const HOTSPOT_CLOCK = 'clock';
export const HOTSPOT_DRAWER = 'drawer';
export const HOTSPOT_WINDOW = 'window';

export const HOTSPOTS = [
  {
    id: HOTSPOT_CLOCK,
    key: '1',
    label: 'Grandfather Clock',
    // The tall clock on the right of the scene.
    x: 872, y: 150, w: 220, h: 452,
    hint: 'The old clock that must chime again.',
  },
  {
    id: HOTSPOT_DRAWER,
    key: '2',
    label: 'Workbench Drawer',
    // The drawer in Milo's workbench, lower left.
    x: 96, y: 470, w: 250, h: 130,
    hint: 'Something rattles inside the drawer.',
  },
  {
    id: HOTSPOT_WINDOW,
    key: '3',
    label: 'Dusty Window',
    // The round attic window, upper left.
    x: 92, y: 96, w: 190, h: 190,
    hint: 'Moonlight and dust over the rooftops.',
  },
];

// Inventory items, shown in the strip from the very start.
export const ITEM_OIL = 'oil';
export const ITEM_KEY = 'key';

export const ITEMS = [
  { id: ITEM_OIL, name: 'Oil Can', short: 'Oil' },
  { id: ITEM_KEY, name: 'Brass Key', short: 'Key' },
];

// The dialogue bar and inventory strip at the bottom of the stage.
export const DIALOG = { x: 40, y: 612, w: 1200, h: 92 };
export const INVENTORY = { x: 40, y: 716, w: 1200, h: 68 };

// Seconds of gear-spin shown after oiling, before the gears settle.
export const GEAR_SPIN_SECONDS = 6;

// Idle animation: Milo breathes and nods on this period (seconds).
export const IDLE_PERIOD = 3.2;
