// MOTHWICK — render: everything the player sees, painted on one canvas in
// code. One art voice throughout: dusk indigo, amber lamplight, teal water,
// parchment dialogue. No images, no fonts from the network — shapes,
// gradients and soft glows only, so the game is static files and the
// screenshots are renders of this code.
import {
  CANVAS_W, CANVAS_H, TOP_BAR_H, SCENE_TOP, SCENE_BOTTOM,
  DIALOGUE_TOP, DIALOGUE_BOTTOM, INVENTORY_TOP, SLOT_SIZE, SLOT_GAP,
  PALETTE, TITLE, SUBTITLE, OBJECTIVE, ITEMS,
} from './config.js';
import { mulberry32 } from './random.js';
import { ROOMS, hotspotsFor, roomName, endingName } from './world.js';

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

function wrapText(ctx, text, maxW) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > maxW && line) {
      lines.push(line);
      line = w;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines;
}

function glow(ctx, x, y, r, color, alpha) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.globalAlpha = alpha;
  ctx.fillStyle = g;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
  ctx.globalAlpha = 1;
}

// ---- characters: silhouette first, detail second -------------------------

export function drawWren(ctx, x, y, s = 1, lit = false) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  // Coat: a long amber trapezoid, the widest shape on the figure.
  ctx.fillStyle = '#c67a2e';
  ctx.beginPath();
  ctx.moveTo(-26, -58);
  ctx.lineTo(26, -58);
  ctx.lineTo(34, 62);
  ctx.lineTo(-34, 62);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#8f5a20';
  ctx.fillRect(-34, 40, 68, 10);
  // Belt lantern: a small warm square that glows when the town is lit.
  ctx.fillStyle = '#3a2a18';
  ctx.fillRect(-8, -6, 16, 20);
  if (lit) glow(ctx, 0, 4, 26, PALETTE.lanternGlow, 0.8);
  ctx.fillStyle = lit ? '#ffe6a8' : '#7a6a4a';
  ctx.fillRect(-5, -3, 10, 14);
  // Head and wide-brim pointed hat: the silhouette that reads at a glance.
  ctx.fillStyle = '#e8c9a0';
  ellipse(ctx, 0, -72, 13, 15);
  ctx.fillStyle = '#232c4e';
  ctx.beginPath();
  ctx.moveTo(-30, -80);
  ctx.quadraticCurveTo(0, -128, 30, -80);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#2e3a63';
  ctx.beginPath();
  ctx.moveTo(-7, -84);
  ctx.lineTo(0, -118);
  ctx.lineTo(7, -84);
  ctx.closePath();
  ctx.fill();
  // Boots.
  ctx.fillStyle = '#2a1c10';
  ctx.fillRect(-26, 58, 18, 10);
  ctx.fillRect(8, 58, 18, 10);
  ctx.restore();
}

export function drawBram(ctx, x, y, s = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  // Seated, round: a brown robe like a sack of grain.
  ctx.fillStyle = '#6b4a2f';
  ctx.beginPath();
  ctx.moveTo(-42, 60);
  ctx.quadraticCurveTo(-52, -20, -20, -38);
  ctx.lineTo(20, -38);
  ctx.quadraticCurveTo(52, -20, 42, 60);
  ctx.closePath();
  ctx.fill();
  // White beard: a cloud that covers the chest.
  ctx.fillStyle = '#e9e4d6';
  ctx.beginPath();
  ctx.moveTo(-18, -52);
  ctx.quadraticCurveTo(-30, -10, -16, 6);
  ctx.quadraticCurveTo(-6, 16, 0, 4);
  ctx.quadraticCurveTo(6, 16, 16, 6);
  ctx.quadraticCurveTo(30, -10, 18, -52);
  ctx.closePath();
  ctx.fill();
  // Face above the beard, flat cap on top.
  ctx.fillStyle = '#e8c9a0';
  ellipse(ctx, 0, -58, 15, 14);
  ctx.fillStyle = '#4a3520';
  ctx.beginPath();
  ctx.moveTo(-20, -66);
  ctx.quadraticCurveTo(0, -84, 20, -66);
  ctx.lineTo(16, -62);
  ctx.lineTo(-16, -62);
  ctx.closePath();
  ctx.fill();
  // A walking stick leaning on his shoulder.
  ctx.strokeStyle = '#3a2a18';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(44, -30);
  ctx.lineTo(52, 60);
  ctx.stroke();
  ctx.restore();
}

export function drawQueen(ctx, x, y, s = 1, time = 0) {
  const flap = Math.sin(time * 1.4) * 0.12;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  // Wings: two big pale ellipses a side, the lower pair smaller.
  ctx.fillStyle = '#efe8d8';
  ctx.save();
  ctx.translate(-34, -30);
  ctx.rotate(-0.5 - flap);
  ellipse(ctx, 0, 0, 74, 42);
  ctx.restore();
  ctx.save();
  ctx.translate(34, -30);
  ctx.rotate(0.5 + flap);
  ellipse(ctx, 0, 0, 74, 42);
  ctx.restore();
  ctx.fillStyle = '#ddd2ba';
  ctx.save();
  ctx.translate(-30, 34);
  ctx.rotate(-0.3 - flap);
  ellipse(ctx, 0, 0, 46, 26);
  ctx.restore();
  ctx.save();
  ctx.translate(30, 34);
  ctx.rotate(0.3 + flap);
  ellipse(ctx, 0, 0, 46, 26);
  ctx.restore();
  // Wing eyespots: amber rings.
  ctx.fillStyle = PALETTE.amber;
  ellipse(ctx, -58, -34, 12, 12);
  ellipse(ctx, 58, -34, 12, 12);
  ctx.fillStyle = '#2a2118';
  ellipse(ctx, -58, -34, 6, 6);
  ellipse(ctx, 58, -34, 6, 6);
  // Fuzzy body and head.
  ctx.fillStyle = '#8a7a5c';
  ellipse(ctx, 0, 0, 20, 58);
  ctx.fillStyle = '#e8c9a0';
  ellipse(ctx, 0, -62, 14, 14);
  // Antennae with crown tips.
  ctx.strokeStyle = '#8a7a5c';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-8, -72);
  ctx.quadraticCurveTo(-26, -104, -34, -118);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(8, -72);
  ctx.quadraticCurveTo(26, -104, 34, -118);
  ctx.stroke();
  ctx.fillStyle = PALETTE.amber;
  ellipse(ctx, -34, -118, 6, 8);
  ellipse(ctx, 34, -118, 6, 8);
  // Eyes that glow faintly.
  ctx.fillStyle = '#ffd98a';
  ellipse(ctx, -6, -64, 3, 4);
  ellipse(ctx, 6, -64, 3, 4);
  ctx.restore();
}

// ---- item icons: one small painted glyph per item -------------------------

export function drawItemIcon(ctx, id, x, y, size) {
  const s = size / 64;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.lineWidth = 3;
  switch (id) {
    case 'key':
      ctx.strokeStyle = '#d9a441';
      ctx.fillStyle = '#d9a441';
      ctx.beginPath();
      ctx.arc(20, 32, 11, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(30, 32);
      ctx.lineTo(52, 32);
      ctx.lineTo(52, 42);
      ctx.moveTo(46, 32);
      ctx.lineTo(46, 38);
      ctx.stroke();
      break;
    case 'oil':
      ctx.fillStyle = '#c98f3a';
      ctx.beginPath();
      ctx.moveTo(26, 8);
      ctx.lineTo(38, 8);
      ctx.lineTo(38, 18);
      ctx.quadraticCurveTo(50, 26, 50, 38);
      ctx.quadraticCurveTo(50, 54, 32, 54);
      ctx.quadraticCurveTo(14, 54, 14, 38);
      ctx.quadraticCurveTo(14, 26, 26, 18);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#f2d492';
      ctx.fillRect(22, 30, 20, 16);
      break;
    case 'striker':
      ctx.fillStyle = '#9aa0ad';
      ctx.beginPath();
      ctx.moveTo(14, 44);
      ctx.lineTo(30, 18);
      ctx.lineTo(44, 40);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#5c5148';
      ctx.beginPath();
      ctx.moveTo(34, 22);
      ctx.lineTo(54, 46);
      ctx.stroke();
      break;
    case 'wick':
      ctx.strokeStyle = '#e8ddc0';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(32, 34, 16, 0, Math.PI * 1.6);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(32, 34, 8, 0, Math.PI * 1.4);
      ctx.stroke();
      break;
    case 'rag':
      ctx.fillStyle = '#8b93a5';
      ctx.beginPath();
      ctx.moveTo(16, 22);
      ctx.lineTo(48, 18);
      ctx.lineTo(50, 46);
      ctx.lineTo(18, 50);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#5f6675';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(18, 34);
      ctx.lineTo(48, 32);
      ctx.stroke();
      break;
    case 'shears':
      ctx.strokeStyle = '#c8ccd4';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(16, 18);
      ctx.lineTo(48, 46);
      ctx.moveTo(48, 18);
      ctx.lineTo(16, 46);
      ctx.stroke();
      ctx.strokeStyle = '#8a6a3a';
      ctx.beginPath();
      ctx.arc(18, 50, 6, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(46, 50, 6, 0, Math.PI * 2);
      ctx.stroke();
      break;
    case 'petal':
      ctx.fillStyle = '#f4efe2';
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2 - Math.PI / 2;
        ctx.save();
        ctx.translate(32, 30);
        ctx.rotate(a);
        ellipse(ctx, 0, -13, 7, 13);
        ctx.restore();
      }
      ctx.fillStyle = PALETTE.amber;
      ellipse(ctx, 32, 30, 6, 6);
      ctx.strokeStyle = '#5c7a4a';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(32, 36);
      ctx.lineTo(32, 54);
      ctx.stroke();
      break;
    case 'charm':
      ctx.fillStyle = '#efe8d8';
      ctx.save();
      ctx.translate(24, 30);
      ctx.rotate(-0.4);
      ellipse(ctx, 0, 0, 16, 10);
      ctx.restore();
      ctx.save();
      ctx.translate(40, 30);
      ctx.rotate(0.4);
      ellipse(ctx, 0, 0, 16, 10);
      ctx.restore();
      ctx.fillStyle = PALETTE.amber;
      ellipse(ctx, 24, 28, 4, 4);
      ellipse(ctx, 40, 28, 4, 4);
      break;
    default:
      ctx.fillStyle = '#888';
      ctx.fillRect(16, 16, 32, 32);
  }
  ctx.restore();
}

// ---- skies and rooms --------------------------------------------------------

function paintNightSky(ctx, time, withMoon) {
  const g = ctx.createLinearGradient(0, SCENE_TOP, 0, SCENE_BOTTOM);
  g.addColorStop(0, PALETTE.nightTop);
  g.addColorStop(0.55, PALETTE.nightMid);
  g.addColorStop(1, '#4a3a55');
  ctx.fillStyle = g;
  ctx.fillRect(0, SCENE_TOP, CANVAS_W, SCENE_BOTTOM - SCENE_TOP);
  // Fixed stars from a seeded generator: same sky every run.
  const rand = mulberry32(20261206);
  ctx.fillStyle = '#e8e4d2';
  for (let i = 0; i < 70; i++) {
    const x = rand() * CANVAS_W;
    const y = SCENE_TOP + rand() * 300;
    const r = 0.6 + rand() * 1.4;
    ctx.globalAlpha = 0.35 + rand() * 0.6;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  if (withMoon) {
    glow(ctx, 1080, 150, 120, '#f2e8c8', 0.5);
    ctx.fillStyle = '#f2e8c8';
    ellipse(ctx, 1080, 150, 46, 46);
    ctx.fillStyle = '#ddd2ae';
    ellipse(ctx, 1066, 140, 9, 9);
    ellipse(ctx, 1092, 162, 6, 6);
  }
  void time;
}

function paintMoths(ctx, time, count, area) {
  const rand = mulberry32(77);
  ctx.fillStyle = PALETTE.mothWhite;
  for (let i = 0; i < count; i++) {
    const bx = area[0] + rand() * area[2];
    const by = area[1] + rand() * area[3];
    const dx = Math.sin(time * 0.7 + i * 2.1) * 14;
    const dy = Math.cos(time * 0.5 + i * 1.3) * 10;
    const flap = Math.sin(time * 6 + i) * 0.3;
    ctx.save();
    ctx.translate(bx + dx, by + dy);
    ctx.rotate(flap * 0.4);
    ctx.globalAlpha = 0.85;
    ellipse(ctx, -4, 0, 5, 3);
    ellipse(ctx, 4, 0, 5, 3);
    ctx.restore();
  }
  ctx.globalAlpha = 1;
}

function paintWorkshop(ctx, world, time) {
  paintNightSky(ctx, time, false);
  // Plank wall: vertical boards with a little hue jitter, seeded once.
  const rand = mulberry32(41);
  for (let x = 0; x < CANVAS_W; x += 64) {
    const shade = 0.85 + rand() * 0.3;
    ctx.fillStyle = `rgb(${Math.round(90 * shade)},${Math.round(61 * shade)},${Math.round(40 * shade)})`;
    ctx.fillRect(x, SCENE_TOP, 62, SCENE_BOTTOM - SCENE_TOP);
    ctx.fillStyle = 'rgba(0,0,0,0.25)';
    ctx.fillRect(x + 62, SCENE_TOP, 2, SCENE_BOTTOM - SCENE_TOP);
  }
  // Floor boards.
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(0, 600, CANVAS_W, 32);
  ctx.fillStyle = 'rgba(255,255,255,0.06)';
  for (let x = 0; x < CANVAS_W; x += 96) ctx.fillRect(x, 600, 2, 32);
  // Window with moonlight.
  ctx.fillStyle = '#1b2340';
  ctx.fillRect(150, 100, 180, 180);
  ctx.fillStyle = '#f2e8c8';
  ellipse(ctx, 240, 170, 34, 34);
  ctx.strokeStyle = PALETTE.wood;
  ctx.lineWidth = 8;
  ctx.strokeRect(150, 100, 180, 180);
  ctx.beginPath();
  ctx.moveTo(240, 100);
  ctx.lineTo(240, 280);
  ctx.moveTo(150, 190);
  ctx.lineTo(330, 190);
  ctx.stroke();
  glow(ctx, 240, 190, 130, '#cdd8f2', 0.16);
  // Door to the canal, left wall.
  ctx.fillStyle = '#4a3220';
  ctx.fillRect(20, 300, 100, 300);
  ctx.fillStyle = '#5a3d28';
  ctx.fillRect(28, 308, 84, 284);
  ctx.fillStyle = PALETTE.amber;
  ellipse(ctx, 104, 460, 5, 5);
  // Coal scuttle, bottom left: a black bucket spilling coal.
  ctx.fillStyle = '#14100c';
  ctx.beginPath();
  ctx.moveTo(150, 500);
  ctx.lineTo(300, 500);
  ctx.lineTo(285, 610);
  ctx.lineTo(165, 610);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#241d16';
  for (let i = 0; i < 9; i++) {
    ellipse(ctx, 170 + (i % 3) * 46, 505 + Math.floor(i / 3) * 8, 16, 9);
  }
  if (!world.flags.keyFound) glow(ctx, 225, 520, 26, PALETTE.amber, 0.5 + 0.2 * Math.sin(time * 3));
  // Workbench with a drawer, centre-left.
  ctx.fillStyle = PALETTE.wood;
  ctx.fillRect(350, 440, 270, 24);
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(360, 464, 18, 136);
  ctx.fillRect(592, 464, 18, 136);
  ctx.fillStyle = '#6b4a2f';
  ctx.fillRect(378, 470, 234, 60);
  ctx.strokeStyle = '#2a1c10';
  ctx.lineWidth = 2;
  ctx.strokeRect(378, 470, 234, 60);
  ctx.fillStyle = PALETTE.amber;
  ellipse(ctx, 495, 500, 6, 6);
  // Tools on the bench: a hammer, a jar, a coil of wick resting on the top.
  ctx.fillStyle = '#8a6a3a';
  ctx.fillRect(380, 428, 46, 10);
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ellipse(ctx, 560, 441, 14, 3);
  ctx.fillStyle = '#e8ddc0';
  ctx.beginPath();
  ctx.arc(560, 428, 12, 0, Math.PI * 2);
  ctx.fill();
  // Wall cabinet, centre-right: locked until the key turns.
  const open = world.flags.cabinetOpen;
  ctx.fillStyle = '#3c2718';
  ctx.fillRect(760, 160, 190, 220);
  ctx.fillStyle = open ? '#2a1c10' : '#5a3d28';
  ctx.fillRect(768, 168, 174, 204);
  ctx.strokeStyle = '#d9a441';
  ctx.lineWidth = 3;
  ctx.strokeRect(768, 168, 174, 204);
  if (open) {
    // Empty shelves: everything the cabinet held is in Wren's satchel now.
    ctx.strokeStyle = '#8a6a3a';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(776, 250);
    ctx.lineTo(934, 250);
    ctx.moveTo(776, 320);
    ctx.lineTo(934, 320);
    ctx.stroke();
  } else {
    ctx.fillStyle = '#d9a441';
    ellipse(ctx, 855, 280, 9, 9);
    ctx.fillRect(851, 288, 8, 16);
    glow(ctx, 855, 280, 30, PALETTE.amber, 0.4 + 0.2 * Math.sin(time * 3 + 1));
  }
  // Hanging lantern, unlit, by the cabinet.
  ctx.strokeStyle = '#2a1c10';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(965, 120);
  ctx.lineTo(965, 150);
  ctx.stroke();
  ctx.fillStyle = '#3a2a18';
  ctx.fillRect(945, 150, 40, 56);
  ctx.fillStyle = '#5c5148';
  ctx.fillRect(951, 158, 28, 40);
  // Stove, far right, with a banked warm glow.
  ctx.fillStyle = '#33302e';
  ctx.fillRect(1140, 430, 130, 180);
  ctx.fillStyle = '#1c1a18';
  ctx.fillRect(1160, 470, 90, 70);
  glow(ctx, 1205, 505, 60, '#e07b2e', 0.5);
  ctx.fillStyle = '#e07b2e';
  ellipse(ctx, 1205, 505, 26, 18);
  // Bram, seated by the stove. Wren, standing centre.
  drawBram(ctx, 1050, 550, 1);
  drawWren(ctx, 685, 540, 1, world.flags.lanternLit);
  // Hotspot glints: small golden diamonds on things still unused.
  paintGlints(ctx, world, time);
}

function paintCanal(ctx, world, time) {
  paintNightSky(ctx, time, true);
  // Rooftops across the water.
  ctx.fillStyle = '#232838';
  ctx.beginPath();
  ctx.moveTo(0, 430);
  ctx.lineTo(180, 360);
  ctx.lineTo(360, 430);
  ctx.lineTo(560, 350);
  ctx.lineTo(760, 430);
  ctx.lineTo(960, 370);
  ctx.lineTo(1150, 430);
  ctx.lineTo(1280, 380);
  ctx.lineTo(1280, 460);
  ctx.lineTo(0, 460);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#ffb347';
  for (let i = 0; i < 12; i++) {
    const wx = 60 + i * 104;
    const wy = 400 + ((i * 37) % 40);
    ctx.globalAlpha = 0.7;
    ctx.fillRect(wx, wy, 10, 14);
  }
  ctx.globalAlpha = 1;
  // The canal: teal water with slow moonlit ripples.
  const wg = ctx.createLinearGradient(0, 430, 0, SCENE_BOTTOM);
  wg.addColorStop(0, PALETTE.teal);
  wg.addColorStop(1, PALETTE.tealDeep);
  ctx.fillStyle = wg;
  ctx.fillRect(0, 430, CANVAS_W, SCENE_BOTTOM - 430);
  ctx.strokeStyle = 'rgba(242,232,200,0.35)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 8; i++) {
    const y = 460 + i * 20;
    ctx.beginPath();
    for (let x = 0; x <= CANVAS_W; x += 40) {
      const yy = y + Math.sin(time * 0.8 + x / 90 + i) * 3;
      if (x === 0) ctx.moveTo(x, yy);
      else ctx.lineTo(x, yy);
    }
    ctx.stroke();
  }
  // Stone steps down to the water, left.
  ctx.fillStyle = PALETTE.stone;
  for (let i = 0; i < 4; i++) {
    ctx.fillRect(80 + i * 26, 420 + i * 40, 340 - i * 26, 40);
    ctx.fillStyle = PALETTE.stoneDark;
    ctx.fillRect(80 + i * 26, 456 + i * 40, 340 - i * 26, 4);
    ctx.fillStyle = PALETTE.stone;
  }
  // Moonpetal between the stones, glowing white.
  if (!world.flags.petalCut) {
    glow(ctx, 490, 470, 70, '#f4efe2', 0.55 + 0.2 * Math.sin(time * 2));
    ctx.fillStyle = '#f4efe2';
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2 - Math.PI / 2;
      ctx.save();
      ctx.translate(490, 462);
      ctx.rotate(a);
      ellipse(ctx, 0, -16, 8, 16);
      ctx.restore();
    }
    ctx.fillStyle = PALETTE.amber;
    ellipse(ctx, 490, 462, 7, 7);
  } else {
    ctx.strokeStyle = '#5c7a4a';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(490, 500);
    ctx.lineTo(490, 470);
    ctx.stroke();
  }
  // The ferryman's boat, tied up, lantern aboard.
  ctx.fillStyle = '#3c2718';
  ctx.beginPath();
  ctx.moveTo(620, 500);
  ctx.lineTo(980, 500);
  ctx.lineTo(940, 560);
  ctx.lineTo(660, 560);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#5a3d28';
  ctx.fillRect(640, 492, 320, 12);
  glow(ctx, 800, 478, 34, PALETTE.amber, 0.6);
  ctx.fillStyle = '#3a2a18';
  ctx.fillRect(788, 460, 24, 32);
  ctx.fillStyle = '#ffe6a8';
  ctx.fillRect(792, 464, 16, 24);
  // Door back to the workshop, and the arch up to the tower.
  ctx.fillStyle = '#4a3220';
  ctx.fillRect(20, 300, 100, 300);
  ctx.fillStyle = '#5a3d28';
  ctx.fillRect(28, 308, 84, 284);
  ctx.fillStyle = PALETTE.amber;
  ellipse(ctx, 104, 460, 5, 5);
  ctx.fillStyle = PALETTE.stoneDark;
  ctx.fillRect(1120, 200, 150, 360);
  ctx.fillStyle = '#1b2340';
  ctx.beginPath();
  ctx.moveTo(1140, 560);
  ctx.lineTo(1140, 300);
  ctx.quadraticCurveTo(1195, 230, 1250, 300);
  ctx.lineTo(1250, 560);
  ctx.closePath();
  ctx.fill();
  drawWren(ctx, 330, 560, 1, world.flags.lanternLit);
  paintMoths(ctx, time, 6, [80, 90, 1120, 260]);
  paintGlints(ctx, world, time);
}

function paintTower(ctx, world, time) {
  paintNightSky(ctx, time, true);
  // The town below: a band of rooftops and warm windows.
  ctx.fillStyle = '#1e2233';
  ctx.fillRect(0, 540, CANVAS_W, 92);
  const rand = mulberry32(99);
  ctx.fillStyle = '#232838';
  for (let x = 0; x < CANVAS_W; x += 90) {
    const h = 30 + rand() * 40;
    ctx.beginPath();
    ctx.moveTo(x, 540);
    ctx.lineTo(x + 45, 540 - h);
    ctx.lineTo(x + 90, 540);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillStyle = '#ffb347';
  for (let i = 0; i < 20; i++) {
    ctx.globalAlpha = 0.5 + rand() * 0.4;
    ctx.fillRect(30 + i * 62, 560 + ((i * 53) % 40), 8, 11);
  }
  ctx.globalAlpha = 1;
  // Stone floor of the tower top.
  ctx.fillStyle = PALETTE.stoneDark;
  ctx.fillRect(0, 600, CANVAS_W, 32);
  // The bell, left: a flared bronze bell with a lip and a clapper, rope down.
  ctx.fillStyle = '#8a6a3a';
  ctx.beginPath();
  ctx.moveTo(180, 150);
  ctx.lineTo(240, 150);
  ctx.lineTo(262, 252);
  ctx.quadraticCurveTo(210, 272, 158, 252);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#6b4a2f';
  ctx.fillRect(150, 250, 120, 12);
  ctx.fillStyle = '#3a2a18';
  ellipse(ctx, 210, 276, 7, 9);
  ctx.fillStyle = '#6b4a2f';
  ctx.fillRect(120, 140, 180, 14);
  ctx.strokeStyle = '#c8b898';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(210, 280);
  ctx.lineTo(210, 520);
  ctx.stroke();
  ctx.fillStyle = '#c8b898';
  ellipse(ctx, 210, 520, 8, 12);
  // The Great Lantern, centre: brass frame, tall glass.
  const lit = world.flags.lanternLit;
  const sooty = !world.flags.glassClean;
  ctx.fillStyle = '#3a2a18';
  ctx.fillRect(620, 520, 40, 80);
  ctx.fillStyle = '#8a6a3a';
  ctx.fillRect(540, 170, 200, 16);
  ctx.fillRect(540, 500, 200, 16);
  ctx.fillRect(540, 170, 16, 346);
  ctx.fillRect(724, 170, 16, 346);
  ctx.beginPath();
  ctx.moveTo(600, 170);
  ctx.lineTo(640, 120);
  ctx.lineTo(680, 170);
  ctx.closePath();
  ctx.fill();
  if (lit) {
    glow(ctx, 640, 340, 260, PALETTE.lanternGlow, 0.85);
    glow(ctx, 640, 340, 130, '#fff2c8', 0.9);
  }
  ctx.fillStyle = lit ? '#ffe9ad' : sooty ? '#3f3a2e' : '#46536b';
  ctx.fillRect(560, 190, 160, 306);
  if (!lit) {
    // A faint moonlit reflection down the clean glass.
    ctx.fillStyle = 'rgba(220,228,245,0.16)';
    ctx.beginPath();
    ctx.moveTo(580, 190);
    ctx.lineTo(610, 190);
    ctx.lineTo(580, 496);
    ctx.lineTo(560, 496);
    ctx.closePath();
    ctx.fill();
  }
  if (lit) {
    ctx.fillStyle = '#e07b2e';
    ctx.beginPath();
    ctx.moveTo(620, 470);
    ctx.quadraticCurveTo(640, 380, 660, 470);
    ctx.quadraticCurveTo(640, 500, 620, 470);
    ctx.closePath();
    ctx.fill();
  }
  if (world.flags.wickFit && !lit) {
    ctx.strokeStyle = '#f2e8c8';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(640, 470);
    ctx.lineTo(640, 428);
    ctx.stroke();
  }
  // Steps down, left edge.
  ctx.fillStyle = '#4a3220';
  ctx.fillRect(20, 300, 100, 300);
  ctx.fillStyle = '#5a3d28';
  ctx.fillRect(28, 308, 84, 284);
  ctx.fillStyle = PALETTE.amber;
  ellipse(ctx, 104, 460, 5, 5);
  // The Moth Queen, when she has arrived.
  if (world.flags.queenHere) {
    if (world.flags.ending === 'moonpetal') glow(ctx, 970, 380, 150, '#f4efe2', 0.4);
    drawQueen(ctx, 970, 380, 1, time);
  }
  drawWren(ctx, 420, 560, 1, lit);
  paintMoths(ctx, time, lit ? 10 : 6, [80, 90, 1120, 300]);
  paintGlints(ctx, world, time);
}

// Small golden diamonds on hotspots that still have something to give, so
// the player can see at a glance what answers back. They pulse gently.
function paintGlints(ctx, world, time) {
  const active = new Set();
  const f = world.flags;
  if (world.room === 'workshop') {
    if (!f.keyFound) active.add('scuttle');
    if (!f.cabinetOpen) active.add('cabinet');
    if (!f.shearsTaken) active.add('bench');
  }
  if (world.room === 'canal') {
    if (!f.petalCut) active.add('petal');
  }
  if (world.room === 'tower') {
    if (!f.lanternLit) active.add('lantern');
    if (f.queenHere && !f.ending) active.add('queen');
  }
  for (const h of hotspotsFor(world)) {
    if (!active.has(h.id)) continue;
    const [hx, hy, hw, hh] = h.rect;
    const cx = hx + hw / 2;
    const cy = hy + 10;
    const a = 0.45 + 0.35 * Math.sin(time * 3 + hx);
    ctx.save();
    ctx.globalAlpha = a;
    ctx.fillStyle = PALETTE.amber;
    ctx.translate(cx, cy);
    ctx.rotate(Math.PI / 4);
    ctx.fillRect(-6, -6, 12, 12);
    ctx.restore();
  }
}

// ---- chrome: top bar, dialogue band, inventory strip ------------------------

function paintTopBar(ctx, world, muted) {
  ctx.fillStyle = '#141a30';
  ctx.fillRect(0, 0, CANVAS_W, TOP_BAR_H);
  ctx.fillStyle = PALETTE.amber;
  ctx.font = 'bold 24px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(TITLE, 24, 28);
  ctx.fillStyle = '#cbb98a';
  ctx.font = 'italic 15px Georgia, serif';
  ctx.fillText(`— ${SUBTITLE}`, 170, 29);
  ctx.fillStyle = '#9aa3c0';
  ctx.font = '14px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(roomName(world), CANVAS_W / 2, 22);
  ctx.fillStyle = '#7c86a8';
  ctx.font = '13px Georgia, serif';
  ctx.fillText(OBJECTIVE, CANVAS_W / 2, 42);
  ctx.textAlign = 'right';
  ctx.fillStyle = '#cbb98a';
  ctx.font = '14px Georgia, serif';
  ctx.fillText(muted ? 'Sound off (M)' : 'Sound on (M)', CANVAS_W - 24, 28);
  ctx.textAlign = 'left';
}

function paintDialogue(ctx, world) {
  ctx.fillStyle = '#2a2118';
  ctx.fillRect(0, DIALOGUE_TOP, CANVAS_W, DIALOGUE_BOTTOM - DIALOGUE_TOP);
  ctx.fillStyle = PALETTE.parchment;
  rr(ctx, 16, DIALOGUE_TOP + 8, CANVAS_W - 32, DIALOGUE_BOTTOM - DIALOGUE_TOP - 16, 10);
  ctx.fill();
  const d = world.dialogue;
  ctx.textBaseline = 'alphabetic';
  if (d) {
    ctx.fillStyle = '#8a6a3a';
    ctx.font = 'bold 13px Georgia, serif';
    ctx.fillText(d.speaker.toUpperCase(), 40, DIALOGUE_TOP + 30);
    ctx.fillStyle = PALETTE.ink;
    ctx.font = '18px Georgia, serif';
    const lines = wrapText(ctx, d.text, CANVAS_W - 80);
    lines.slice(0, 2).forEach((line, i) => {
      ctx.fillText(line, 40, DIALOGUE_TOP + 56 + i * 22);
    });
  } else {
    ctx.fillStyle = '#6b5a3a';
    ctx.font = 'italic 17px Georgia, serif';
    const lines = wrapText(ctx, world.response || '…', CANVAS_W - 80);
    lines.slice(0, 2).forEach((line, i) => {
      ctx.fillText(line, 40, DIALOGUE_TOP + 40 + i * 22);
    });
    ctx.fillStyle = '#9a8a68';
    ctx.font = '12px Georgia, serif';
    ctx.textAlign = 'right';
    ctx.fillText('Click a glowing thing — or talk to Bram.', CANVAS_W - 40, DIALOGUE_TOP + 40);
    ctx.textAlign = 'left';
  }
}

function paintInventory(ctx, world) {
  ctx.fillStyle = '#241a10';
  ctx.fillRect(0, INVENTORY_TOP, CANVAS_W, CANVAS_H - INVENTORY_TOP);
  ctx.fillStyle = '#cbb98a';
  ctx.font = 'bold 12px Georgia, serif';
  ctx.textAlign = 'right';
  ctx.fillText('SATCHEL  ·  click an item, then click where it goes', CANVAS_W - 24, INVENTORY_TOP + 22);
  ctx.textAlign = 'left';
  const inv = world.inventory;
  for (let i = 0; i < 8; i++) {
    const sx = 24 + i * (SLOT_SIZE + SLOT_GAP);
    const sy = INVENTORY_TOP + 4;
    const id = inv.items[i];
    const selected = inv.selected === id;
    ctx.fillStyle = selected ? '#3a2c14' : '#171208';
    rr(ctx, sx, sy, SLOT_SIZE, SLOT_SIZE, 8);
    ctx.fill();
    ctx.strokeStyle = selected ? PALETTE.amber : '#4a3a22';
    ctx.lineWidth = selected ? 3 : 1;
    ctx.stroke();
    if (id) {
      drawItemIcon(ctx, id, sx, sy, SLOT_SIZE);
      ctx.fillStyle = selected ? PALETTE.amber : '#cbb98a';
      ctx.font = '11px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText(ITEMS[id].name, sx + SLOT_SIZE / 2, sy + SLOT_SIZE + 14);
      ctx.textAlign = 'left';
    }
  }
}

function paintHoverLabel(ctx, world, ui) {
  if (!ui.mouse.inside) return;
  const { x, y } = ui.mouse;
  let label = null;
  if (ui.hovered) {
    const hot = hotspotsFor(world).find((h) => h.id === ui.hovered);
    if (hot) label = hot.label;
  }
  const selected = world.inventory.selected;
  if (selected) {
    label = label ? `${ITEMS[selected].name} → ${label}` : ITEMS[selected].name;
  }
  if (!label) return;
  ctx.font = '14px Georgia, serif';
  const w = ctx.measureText(label).width + 20;
  const lx = Math.min(Math.max(x + 14, 8), CANVAS_W - w - 8);
  const ly = Math.min(y + 16, CANVAS_H - 34);
  ctx.fillStyle = 'rgba(20,16,10,0.92)';
  rr(ctx, lx, ly, w, 26, 6);
  ctx.fill();
  ctx.fillStyle = '#f2e3c2';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, lx + 10, ly + 14);
  ctx.textBaseline = 'alphabetic';
  // Cursor ring.
  ctx.strokeStyle = selected ? PALETTE.amber : '#f2e3c2';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(x, y, 10, 0, Math.PI * 2);
  ctx.stroke();
}

function paintEndingBanner(ctx, world) {
  const name = endingName(world);
  if (!name) return;
  ctx.fillStyle = 'rgba(20,16,10,0.72)';
  ctx.fillRect(0, 200, CANVAS_W, 130);
  ctx.fillStyle = PALETTE.amber;
  ctx.font = 'bold 44px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(name.toUpperCase(), CANVAS_W / 2, 262);
  ctx.fillStyle = '#f2e3c2';
  ctx.font = 'italic 19px Georgia, serif';
  ctx.fillText(
    world.flags.ending === 'moonpetal'
      ? 'Mothwick keeps its light — and the Queen keeps her word.'
      : 'The light holds, loud and bright. Mothwick is safe tonight.',
    CANVAS_W / 2,
    300,
  );
  ctx.textAlign = 'left';
}

// ---- the frame ----------------------------------------------------------------

export function render(ctx, world, ui) {
  ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);
  const time = ui.time || 0;
  if (world.room === 'workshop') paintWorkshop(ctx, world, time);
  else if (world.room === 'canal') paintCanal(ctx, world, time);
  else paintTower(ctx, world, time);
  paintEndingBanner(ctx, world);
  paintTopBar(ctx, world, ui.muted);
  paintDialogue(ctx, world);
  paintInventory(ctx, world);
  paintHoverLabel(ctx, world, ui);
}

export { ROOMS };
