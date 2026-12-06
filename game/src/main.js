// MOTHWICK — main: boot the canvas, run the frame loop, wire clicks to
// the world. One rAF loop, no waiting anywhere: every click answers in
// the same frame with a response line, and the dialogue band always shows
// something. ?shot= stages a screenshot state; ?t= freezes the clock for
// deterministic captures. Exposes window.__world for play-testing.
import { CANVAS_W, CANVAS_H } from './config.js';
import { createWorld, clickHotspot, hotspotsFor } from './world.js';
import { selectItem } from './inventory.js';
import { attachInput } from './input.js';
import { render } from './render.js';
import { stageShot } from './shots.js';
import {
  createAudio, unlockAudio, toggleMute, playPickup, playBell, playFlame, playKnock,
} from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const params = new URLSearchParams(window.location.search);
const world = createWorld();
const audio = createAudio();

const ui = {
  time: 0,
  hovered: null,
  mouse: { x: 0, y: 0, inside: false },
  muted: false,
  frozenTime: params.has('t') ? Number(params.get('t') || 0) : null,
};

// A screenshot state plays the real game into place before the first frame.
const shot = params.get('shot');
if (shot) {
  stageShot(world, shot);
  ui.hovered = world.hovered;
}

window.__world = world;
window.__ui = ui;

function soundFor(worldBefore, worldAfter, hotspotId) {
  const f = worldAfter.flags;
  if (f.ending === 'bell' && !worldBefore.flags.ending) return () => playBell(audio);
  if (f.lanternLit && !worldBefore.flags.lanternLit) return () => playFlame(audio);
  if (worldAfter.inventory.items.length > worldBefore.inventory.items.length) {
    return () => playPickup(audio);
  }
  if (hotspotId === 'cabinet' && !f.cabinetOpen) return () => playKnock(audio);
  return null;
}

const { input } = attachInput(canvas, {
  world: () => world,
  onHover: (hovered) => {
    ui.hovered = hovered;
    world.hovered = hovered;
  },
  onHotspot: (hotspotId) => {
    unlockAudio(audio);
    const before = {
      flags: { ...world.flags },
      inventory: { items: [...world.inventory.items] },
    };
    clickHotspot(world, hotspotId);
    const sound = soundFor(before, world, hotspotId);
    if (sound) sound();
  },
  onSlot: (index) => {
    unlockAudio(audio);
    const id = world.inventory.items[index];
    if (id) selectItem(world.inventory, id);
  },
  onDeselect: () => {
    world.inventory.selected = null;
  },
  onMute: () => {
    ui.muted = toggleMute(audio);
  },
});

ui.mouse = input.mouse;

// A staged screenshot hovers a hotspot with no real pointer: park the
// cursor in the middle of the staged hotspot so its label renders.
if (shot && world.hovered) {
  const hot = hotspotsFor(world).find((h) => h.id === world.hovered);
  if (hot) {
    const [hx, hy, hw, hh] = hot.rect;
    input.mouse.x = hx + hw / 2;
    input.mouse.y = hy + hh / 2;
    input.mouse.inside = true;
  }
}

function frame(now) {
  ui.time = ui.frozenTime !== null ? ui.frozenTime : now / 1000;
  render(ctx, world, ui);
  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);

// Keep the canvas crisp if the page is zoomed: the element is fixed at
// 1280x800 and CSS scales it to the window.
function fitCanvas() {
  const scale = Math.min(window.innerWidth / CANVAS_W, window.innerHeight / CANVAS_H);
  canvas.style.width = `${Math.floor(CANVAS_W * scale)}px`;
  canvas.style.height = `${Math.floor(CANVAS_H * scale)}px`;
}
window.addEventListener('resize', fitCanvas);
fitCanvas();
