// MOTHWICK — inventory: the strip at the bottom of the screen. Pure data:
// a list of item ids in the order Wren picked them up, plus which slot is
// selected for use. No DOM, no canvas, so the world test can drive it in
// Node exactly as the browser does.
import { ITEMS } from './config.js';

export function createInventory() {
  return { items: [], selected: null };
}

export function hasItem(inv, id) {
  return inv.items.includes(id);
}

export function addItem(inv, id) {
  if (!ITEMS[id]) throw new Error(`unknown item ${id}`);
  if (!hasItem(inv, id)) inv.items.push(id);
  return inv;
}

export function removeItem(inv, id) {
  inv.items = inv.items.filter((held) => held !== id);
  if (inv.selected === id) inv.selected = null;
  return inv;
}

// Selecting an item arms it for use on the next hotspot clicked. Selecting
// the same slot again, or clicking empty space, disarms it.
export function selectItem(inv, id) {
  if (id !== null && !hasItem(inv, id)) return inv;
  inv.selected = inv.selected === id ? null : id;
  return inv;
}

export function selectedItem(inv) {
  return inv.selected === null ? null : ITEMS[inv.selected];
}

export function inventoryNames(inv) {
  return inv.items.map((id) => ITEMS[id].name);
}
