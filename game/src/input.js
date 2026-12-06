// MOTHWICK — input: mouse, touch and keyboard for one canvas. Hovering a
// hotspot shows its label beside the cursor; clicking answers at once.
// Clicking an inventory slot selects the item, clicking a hotspot uses it.
// Escape (or right-click) deselects, number keys 1-8 pick slots, M mutes.
import { CANVAS_W, CANVAS_H, INVENTORY_TOP, SLOT_SIZE, SLOT_GAP } from './config.js';
import { hotspotAt } from './world.js';

export function createInput() {
  return { mouse: { x: 0, y: 0, inside: false }, hovered: null };
}

export function inventorySlotAt(x, y, count) {
  if (y < INVENTORY_TOP + 4 || y > INVENTORY_TOP + 4 + SLOT_SIZE) return -1;
  const startX = 24;
  for (let i = 0; i < count; i++) {
    const sx = startX + i * (SLOT_SIZE + SLOT_GAP);
    if (x >= sx && x <= sx + SLOT_SIZE) return i;
  }
  return -1;
}

// Attach to a canvas. `hooks` is what the game does with each gesture:
// world() returns the live state; onHover(hotspotId|null),
// onHotspot(id), onSlot(index), onDeselect(), onMute().
export function attachInput(canvas, hooks) {
  const input = createInput();

  function toCanvas(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * CANVAS_W,
      y: ((event.clientY - rect.top) / rect.height) * CANVAS_H,
    };
  }

  function onMove(event) {
    const p = toCanvas(event);
    input.mouse.x = p.x;
    input.mouse.y = p.y;
    input.mouse.inside = true;
    const hot = hotspotAt(hooks.world(), p.x, p.y);
    input.hovered = hot ? hot.id : null;
    hooks.onHover(input.hovered);
  }

  function onClick(event) {
    const p = toCanvas(event);
    const world = hooks.world();
    const slot = inventorySlotAt(p.x, p.y, world.inventory.items.length);
    if (slot >= 0) {
      hooks.onSlot(slot);
      return;
    }
    const hot = hotspotAt(world, p.x, p.y);
    if (hot) {
      hooks.onHotspot(hot.id);
      return;
    }
    hooks.onDeselect();
  }

  function onKey(event) {
    const world = hooks.world();
    if (event.key === 'Escape') {
      hooks.onDeselect();
    } else if (event.key === 'm' || event.key === 'M') {
      hooks.onMute();
    } else if (/^[1-8]$/.test(event.key)) {
      const i = Number(event.key) - 1;
      if (i < world.inventory.items.length) hooks.onSlot(i);
    }
  }

  function onContext(event) {
    event.preventDefault();
    hooks.onDeselect();
  }

  canvas.addEventListener('pointermove', onMove);
  canvas.addEventListener('pointerdown', onClick);
  canvas.addEventListener('pointerleave', () => {
    input.mouse.inside = false;
    hooks.onHover(null);
  });
  canvas.addEventListener('contextmenu', onContext);
  window.addEventListener('keydown', onKey);

  return { input };
}
