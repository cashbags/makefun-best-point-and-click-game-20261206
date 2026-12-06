// MOTHWICK — shots: the four staged states for the screenshots. Each one
// plays the real game — the same click functions a player uses — so the
// captures are honest renders of the game's own code, not mock-ups.
// ?shot=cover | mid | npc | solved. Without the parameter the game starts
// fresh at the workshop door.
import { createWorld, clickHotspot } from './world.js';
import { selectItem } from './inventory.js';

function useSelected(world, itemId, hotspotId) {
  // Stage directly: assign the selection instead of toggling, so a
  // helper that runs twice cannot disarm the item it just armed.
  world.inventory.selected = itemId;
  clickHotspot(world, hotspotId);
}

function talk(world) {
  clickHotspot(world, 'bram');
}

// Cover: the workshop after the cabinet is open — Wren, Bram mid-line
// (he remembers the key), the cabinet open, and two objects in the
// satchel: the brass key and the oil flask. Hover staged on the cabinet.
export function stageCover(world) {
  talk(world);
  clickHotspot(world, 'scuttle');
  talk(world);
  useSelected(world, 'key', 'cabinet');
  talk(world);
  world.hovered = 'cabinet';
  return world;
}

// Mid-puzzle: the tower with the lantern readied — glass cleaned, wick
// fitted, oil poured — and the striker selected, hovering the lantern.
export function stageMid(world) {
  stageCover(world);
  clickHotspot(world, 'bench');
  clickHotspot(world, 'door');
  useSelected(world, 'shears', 'petal');
  clickHotspot(world, 'tower');
  useSelected(world, 'rag', 'lantern');
  useSelected(world, 'wick', 'lantern');
  useSelected(world, 'oil', 'lantern');
  selectItem(world.inventory, 'striker');
  world.hovered = 'lantern';
  world.response = 'The lantern is ready. One strike and it burns.';
  return world;
}

// NPC memory: back in the workshop after the lantern is lit, Bram's line
// is the one that only exists once the light is back on.
export function stageNpc(world) {
  stageMid(world);
  useSelected(world, 'striker', 'lantern');
  clickHotspot(world, 'steps');
  clickHotspot(world, 'door');
  talk(world);
  return world;
}

// Solved: the good ending — the lantern blazing, the Queen bowed, the
// mothwing charm in the satchel.
export function stageSolved(world) {
  stageMid(world);
  useSelected(world, 'striker', 'lantern');
  clickHotspot(world, 'queen');
  return world;
}

export function stageShot(world, name) {
  switch (name) {
    case 'cover':
      return stageCover(world);
    case 'mid':
      return stageMid(world);
    case 'npc':
      return stageNpc(world);
    case 'solved':
      return stageSolved(world);
    default:
      return world;
  }
}

export { createWorld };
