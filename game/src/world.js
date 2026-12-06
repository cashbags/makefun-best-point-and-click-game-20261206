// MOTHWICK — world: the three rooms, their hotspots and the puzzle chain.
// Pure logic: no DOM, no canvas, no clock. The browser renders this state
// and the world test drives it in Node. The chain is find → use → unlock →
// confront, never combine-everything-with-everything: each step names the
// one thing it needs, and the response says what is missing.
import { ITEMS } from './config.js';
import { addItem, hasItem, removeItem } from './inventory.js';
import { bramLine, queenLine, WREN } from './dialogue.js';

export function createWorld() {
  return {
    room: 'workshop',
    flags: {
      talkedBram: false,
      keyFound: false,
      cabinetOpen: false,
      shearsTaken: false,
      petalCut: false,
      glassClean: false,
      wickFit: false,
      oilPoured: false,
      lanternLit: false,
      snuffed: false,
      queenHere: false,
      ending: null,
    },
    inventory: { items: [], selected: null },
    dialogue: null,
    response: 'Click something. Bram is waiting by the stove.',
    hovered: null,
  };
}

// Hotspot rectangles are canvas coordinates (1280x800). The renderer draws
// the scene to match these boxes, and input hit-tests against them.
export const ROOMS = {
  workshop: {
    id: 'workshop',
    name: 'Lantern Workshop',
    hotspots: [
      { id: 'door', label: 'Door to the canal steps', rect: [20, 300, 100, 300] },
      { id: 'scuttle', label: 'Coal scuttle', rect: [150, 500, 150, 110] },
      { id: 'bench', label: 'Workbench drawer', rect: [350, 440, 270, 170] },
      { id: 'cabinet', label: 'Wall cabinet', rect: [760, 160, 190, 220] },
      { id: 'bram', label: 'Old Bram', rect: [980, 390, 140, 220] },
      { id: 'stove', label: 'Stove', rect: [1140, 430, 130, 180] },
    ],
  },
  canal: {
    id: 'canal',
    name: 'Canal Steps',
    hotspots: [
      { id: 'door', label: 'Back to the workshop', rect: [20, 300, 100, 300] },
      { id: 'petal', label: 'Moonpetal', rect: [420, 420, 140, 120] },
      { id: 'boat', label: 'Ferryman\u2019s boat', rect: [620, 460, 360, 140] },
      { id: 'water', label: 'Canal water', rect: [1000, 500, 260, 120] },
      { id: 'tower', label: 'Steps up to the bell tower', rect: [1120, 200, 150, 360] },
    ],
  },
  tower: {
    id: 'tower',
    name: 'Bell Tower Top',
    hotspots: [
      { id: 'steps', label: 'Steps down to the canal', rect: [20, 300, 100, 300] },
      { id: 'bell', label: 'Bell rope', rect: [120, 150, 180, 370] },
      { id: 'lantern', label: 'The Great Lantern', rect: [520, 150, 240, 370] },
      { id: 'queen', label: 'The Moth Queen', rect: [820, 200, 300, 360] },
    ],
  },
};

export function roomName(state) {
  return ROOMS[state.room].name;
}

// The Queen is only a hotspot once she has arrived; before that the tower
// top shows empty sky where she will appear.
export function hotspotsFor(state) {
  const all = ROOMS[state.room].hotspots;
  if (state.room === 'tower' && !state.flags.queenHere) {
    return all.filter((h) => h.id !== 'queen');
  }
  return all;
}

export function hotspotAt(state, x, y) {
  for (const h of hotspotsFor(state)) {
    const [hx, hy, hw, hh] = h.rect;
    if (x >= hx && x <= hx + hw && y >= hy && y <= hy + hh) return h;
  }
  return null;
}

function say(state, response, dialogue = null) {
  state.response = response;
  if (dialogue) state.dialogue = dialogue;
  return state;
}

function goTo(state, room) {
  state.room = room;
  state.hovered = null;
  return state;
}

// One click on a hotspot. If an inventory item is selected, the click is a
// use-item-on-hotspot attempt; otherwise the hotspot's own action runs.
// Every branch answers at once with a response line — no waiting, no dead UI.
export function clickHotspot(state, hotspotId) {
  const inv = state.inventory;
  const selected = inv.selected;
  state.dialogue = null;
  if (selected) {
    inv.selected = null;
    return useItemOn(state, selected, hotspotId);
  }
  return hotspotAction(state, hotspotId);
}

function useItemOn(state, itemId, hotspotId) {
  const f = state.flags;
  const inv = state.inventory;
  // The lantern is the only multi-step use target; each item has one job.
  if (hotspotId === 'lantern' && state.room === 'tower') {
    if (f.lanternLit) return say(state, WREN.lanternBurning);
    if (itemId === 'rag' && !f.glassClean) {
      f.glassClean = true;
      return say(state, WREN.lanternCleaned);
    }
    if (itemId === 'wick' && !f.wickFit) {
      f.wickFit = true;
      return say(state, WREN.lanternWick);
    }
    if (itemId === 'oil' && !f.oilPoured) {
      f.oilPoured = true;
      return say(state, WREN.lanternOiled);
    }
    if (itemId === 'striker') {
      if (!f.wickFit) return say(state, WREN.lanternNoWick);
      if (!f.oilPoured) return say(state, WREN.lanternNoOil);
      if (!f.glassClean) {
        f.snuffed = true;
        return say(state, WREN.lanternSnuffed);
      }
      f.lanternLit = true;
      f.queenHere = true;
      return say(state, WREN.lanternLit, queenLine(f));
    }
    return say(state, WREN.wrongItem);
  }
  // The cabinet opens only to its own key.
  if (hotspotId === 'cabinet' && state.room === 'workshop') {
    if (f.cabinetOpen) return say(state, WREN.cabinetEmpty);
    if (itemId === 'key') {
      f.cabinetOpen = true;
      addItem(inv, 'oil');
      addItem(inv, 'striker');
      addItem(inv, 'wick');
      addItem(inv, 'rag');
      return say(state, WREN.cabinetOpen);
    }
    return say(state, WREN.wrongItem);
  }
  // The moonpetal needs shears; bare hands would bruise it.
  if (hotspotId === 'petal' && state.room === 'canal') {
    if (f.petalCut) return say(state, WREN.petalGone);
    if (itemId === 'shears') {
      f.petalCut = true;
      addItem(inv, 'petal');
      return say(state, WREN.petalCut);
    }
    return say(state, WREN.wrongItem);
  }
  return say(state, WREN.wrongItem);
}

function hotspotAction(state, hotspotId) {
  const f = state.flags;
  const inv = state.inventory;
  switch (state.room) {
    case 'workshop':
      switch (hotspotId) {
        case 'door':
          goTo(state, 'canal');
          return say(state, WREN.doorCanal);
        case 'scuttle':
          if (!f.keyFound) {
            f.keyFound = true;
            addItem(inv, 'key');
            return say(state, WREN.scuttleFirst);
          }
          return say(state, WREN.scuttleEmpty);
        case 'bench':
          if (!f.shearsTaken) {
            f.shearsTaken = true;
            addItem(inv, 'shears');
            return say(state, WREN.drawerShears);
          }
          return say(state, WREN.drawerEmpty);
        case 'cabinet':
          if (f.cabinetOpen) return say(state, WREN.cabinetEmpty);
          return say(state, WREN.cabinetLocked);
        case 'bram': {
          f.talkedBram = true;
          return say(state, '', bramLine(f, hasItem(inv, 'petal')));
        }
        case 'stove':
          return say(state, WREN.stove);
        default:
          return say(state, WREN.nothingHere);
      }
    case 'canal':
      switch (hotspotId) {
        case 'door':
          goTo(state, 'workshop');
          return say(state, WREN.doorWorkshop);
        case 'petal':
          if (f.petalCut) return say(state, WREN.petalGone);
          return say(state, WREN.petalNoShears);
        case 'boat':
          return say(state, WREN.boat);
        case 'water':
          return say(state, WREN.water);
        case 'tower':
          goTo(state, 'tower');
          return say(state, WREN.stepsTower);
        default:
          return say(state, WREN.nothingHere);
      }
    case 'tower':
      switch (hotspotId) {
        case 'steps':
          goTo(state, 'canal');
          return say(state, WREN.stepsDown);
        case 'bell':
          if (f.ending) return say(state, WREN.nothingHere);
          if (!f.queenHere) return say(state, WREN.bellEarly);
          f.ending = 'bell';
          return say(state, WREN.bellRung, queenLine(f));
        case 'lantern': {
          if (f.lanternLit) return say(state, WREN.lanternBurning);
          if (!f.wickFit) return say(state, WREN.lanternNoWick);
          if (!f.oilPoured) return say(state, WREN.lanternNoOil);
          if (!f.glassClean) return say(state, WREN.lanternSooty);
          return say(state, 'The lantern is ready. One strike and it burns.');
        }
        case 'queen':
          if (!f.queenHere) return say(state, WREN.nothingHere);
          if (f.ending) return say(state, '', queenLine(f));
          if (hasItem(inv, 'petal')) {
            f.ending = 'moonpetal';
            removeItem(inv, 'petal');
            addItem(inv, 'charm');
            return say(state, WREN.queenOffered, queenLine(f));
          }
          return say(state, WREN.queenNoPetal, queenLine(f));
        default:
          return say(state, WREN.nothingHere);
      }
    default:
      return say(state, WREN.nothingHere);
  }
}

// The six puzzles, in chain order, for the title and the world test.
export const PUZZLES = [
  'Find the brass key in the coal scuttle',
  'Unlock the wall cabinet for oil, striker, wick and rag',
  'Cut the moonpetal with the brass shears',
  'Ready the Great Lantern: clean glass, fit wick, pour oil',
  'Strike the lantern and light it',
  'Confront the Moth Queen: offer the moonpetal, or ring the bell',
];

export function puzzleProgress(state) {
  const f = state.flags;
  return [
    f.keyFound,
    f.cabinetOpen,
    f.petalCut,
    f.glassClean && f.wickFit && f.oilPoured,
    f.lanternLit,
    f.ending !== null,
  ];
}

export function endingName(state) {
  if (state.flags.ending === 'moonpetal') return 'The Queen Bows (good ending)';
  if (state.flags.ending === 'bell') return 'The Bell Rings (other ending)';
  return null;
}

export { ITEMS };
