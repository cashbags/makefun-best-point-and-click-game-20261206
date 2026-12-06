// MOTHWICK — config: one place for the numbers every other module shares.
// Canvas is 1280x800: a top bar, the painted scene, a dialogue band, then
// the inventory strip. The palette is one dusk voice: indigo night, amber
// lamplight, teal canal water, parchment dialogue. Nothing here is read
// from the network; the game is static files only.
export const CANVAS_W = 1280;
export const CANVAS_H = 800;

export const TOP_BAR_H = 56;
export const SCENE_TOP = 56;
export const SCENE_BOTTOM = 632;
export const DIALOGUE_TOP = 632;
export const DIALOGUE_BOTTOM = 712;
export const INVENTORY_TOP = 712;
export const INVENTORY_H = 88;
export const SLOT_SIZE = 64;
export const SLOT_GAP = 10;

export const ROOM_IDS = ['workshop', 'canal', 'tower'];

export const PALETTE = {
  nightTop: '#1b2340',
  nightMid: '#2c3560',
  horizon: '#b4763f',
  amber: '#ffb347',
  amberDeep: '#e07b2e',
  lanternGlow: '#ffd98a',
  teal: '#2e6f73',
  tealDeep: '#173f45',
  parchment: '#f2e3c2',
  parchmentDark: '#d9c49a',
  ink: '#2a2118',
  wood: '#5a3d28',
  woodDark: '#3c2718',
  woodLight: '#7a5636',
  stone: '#6b6f7d',
  stoneDark: '#454857',
  mothWhite: '#efe8d8',
};

export const TITLE = 'MOTHWICK';
export const SUBTITLE = 'relight the great lantern';
export const OBJECTIVE = 'Relight the Great Lantern before the Moth Queen arrives';

// The eight things Wren can carry. The title promises eight items; the
// world module hands them out in the puzzle chain, and the mothwing charm
// only ever arrives with the good ending.
export const ITEMS = {
  key: { id: 'key', name: 'Brass Key', blurb: 'Warm from the coals. Shaped like a moth.' },
  oil: { id: 'oil', name: 'Oil Flask', blurb: 'Lamp oil, thick and clear.' },
  striker: { id: 'striker', name: 'Striker', blurb: 'Flint and steel. One good spark.' },
  wick: { id: 'wick', name: 'Wick', blurb: 'A fresh cotton wick, still coiled.' },
  rag: { id: 'rag', name: 'Soot Rag', blurb: 'For the lantern glass. Already grey.' },
  shears: { id: 'shears', name: 'Brass Shears', blurb: 'For cutting wicks — and flowers.' },
  petal: { id: 'petal', name: 'Moonpetal', blurb: 'A white flower that only opens at night.' },
  charm: { id: 'charm', name: 'Mothwing Charm', blurb: 'The Queen\u2019s thanks, warm as lamplight.' },
};
