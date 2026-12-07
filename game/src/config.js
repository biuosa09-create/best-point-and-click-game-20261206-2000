// The Clockmaker's Cottage: shared constants for the whole game.
// One room, one canvas: 1280 by 720, painted with the canvas 2D API.
export const CANVAS_WIDTH = 1280;
export const CANVAS_HEIGHT = 720;

// The floor line and the bands the interface lives in.
export const FLOOR_Y = 520;
export const DIALOGUE_Y = 596;
export const DIALOGUE_HEIGHT = 66;
export const INVENTORY_Y = 668;
export const INVENTORY_HEIGHT = 48;

// Palette: a cottage at dusk, lamplight against blue evening.
export const PALETTE = {
  wallTop: '#5d4a6e',
  wallBottom: '#3d2f4d',
  wainscot: '#4a3423',
  floorLight: '#7a5230',
  floorDark: '#5f3d22',
  woodDark: '#3a2415',
  woodMid: '#6b4423',
  brass: '#d9a441',
  brassDark: '#9c6f1e',
  glass: '#1d2b4a',
  rugRed: '#8e2f38',
  rugGold: '#d9a441',
  cream: '#f4e6c8',
  ink: '#241a12',
  dialogueBg: 'rgba(24, 16, 10, 0.88)',
  dialogueLine: '#d9a441',
};

// The three inventory items, in the order they join the strip.
export const ITEMS = {
  oil: { id: 'oil', name: 'Oil Can', key: '1', color: '#7fae8e' },
  fish: { id: 'fish', name: 'Dried Fish', key: '2', color: '#c98f5f' },
  key: { id: 'key', name: 'Brass Key', key: '3', color: '#d9a441' },
};

// Hotspot geometry in canvas coordinates (x, y, width, height).
// Each one is a place in the room the player can click.
export const HOTSPOTS = {
  window: { x: 70, y: 60, w: 230, h: 240, label: 'Window' },
  clock: { x: 950, y: 40, w: 230, h: 400, label: 'Great Clock' },
  shelf: { x: 560, y: 90, w: 340, h: 110, label: 'Shelf' },
  oilcan: { x: 800, y: 128, w: 80, h: 62, label: 'Oil Can' },
  pantry: { x: 60, y: 330, w: 150, h: 190, label: 'Pantry' },
  cat: { x: 540, y: 490, w: 200, h: 80, label: 'Miso the Cat' },
};

// Where Wren stands, and where the rug (and the cat on it) sits.
export const WREN = { x: 850, y: 400 };
export const RUG = { x: 640, y: 545, rx: 220, ry: 34 };
