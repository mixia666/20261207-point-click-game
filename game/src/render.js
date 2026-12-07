// render.js — everything the eye sees, painted on one canvas with plain
// 2D shapes. No images, no network: every wall, wave and face is drawn here.
//
// The frame is painted back to front: the room, then the glowing spots,
// then the people, then the chrome (dialogue bar, satchel, title), then
// the ending card when the lamp is lit. A screenshot of any frame must
// read as a complete point-and-click game on its own: a painted scene,
// a character, three usable-looking spots, a line of dialogue, and a
// satchel strip with objects in it.

import { VIEW_W, VIEW_H, FLOOR_Y, INVENTORY_Y, DIALOGUE_Y, GLOW_PERIOD, ITEMS } from './config.js';
import { SCENES, visibleHotspots } from './scenes.js';
import { itemName } from './state.js';

/** Paint one frame. `hover` is the hotspot under the mouse, if any. */
export function render(ctx, state, time, hover) {
  ctx.clearRect(0, 0, VIEW_W, VIEW_H);
  paintSceneBack(ctx, state, time);
  drawHotspots(ctx, state, time, hover);
  drawPeople(ctx, state, time);
  drawVignette(ctx);
  drawDialogueBar(ctx, state);
  drawInventoryStrip(ctx, state);
  drawSceneTitle(ctx, state);
  if (state.won) drawEnding(ctx, state, time);
}

// ---------------------------------------------------------------- backgrounds

function paintSceneBack(ctx, state, time) {
  if (state.scene === 'cottage') paintCottage(ctx, time);
  else if (state.scene === 'cliff') paintCliff(ctx, time);
  else paintLampRoom(ctx, state, time);
}

function paintCottage(ctx, time) {
  // Warm wooden walls, firelight on the left, a rainy window on the right.
  const wall = ctx.createLinearGradient(0, 0, 0, FLOOR_Y);
  wall.addColorStop(0, '#5a3d24');
  wall.addColorStop(1, '#3a2716');
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, VIEW_W, FLOOR_Y);
  // Wall planks.
  ctx.strokeStyle = 'rgba(0,0,0,0.25)';
  ctx.lineWidth = 2;
  for (let y = 60; y < FLOOR_Y; y += 74) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(VIEW_W, y); ctx.stroke();
  }
  // Stone fireplace, left, with a live fire.
  ctx.fillStyle = '#6b6f75';
  roundRect(ctx, 60, 300, 220, 296, 12); ctx.fill();
  ctx.fillStyle = '#2c2c30';
  roundRect(ctx, 100, 430, 140, 166, 8); ctx.fill();
  const flame = 26 + Math.sin(time * 5) * 6;
  const fire = ctx.createRadialGradient(170, 500, 4, 170, 500, 110);
  fire.addColorStop(0, 'rgba(255,190,80,0.95)');
  fire.addColorStop(0.5, 'rgba(255,110,30,0.55)');
  fire.addColorStop(1, 'rgba(255,110,30,0)');
  ctx.fillStyle = fire;
  ctx.beginPath(); ctx.arc(170, 500, 110, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffb84d';
  ctx.beginPath();
  ctx.moveTo(170, 500 - flame - 26);
  ctx.quadraticCurveTo(196, 480, 186, 510);
  ctx.quadraticCurveTo(170, 526, 154, 510);
  ctx.quadraticCurveTo(146, 480, 170, 500 - flame - 26);
  ctx.fill();
  // Window with rain and moon, right of centre.
  ctx.fillStyle = '#1d2b45';
  roundRect(ctx, 700, 130, 200, 220, 10); ctx.fill();
  ctx.strokeStyle = '#8a6b45'; ctx.lineWidth = 8;
  roundRect(ctx, 700, 130, 200, 220, 10); ctx.stroke();
  ctx.strokeStyle = 'rgba(180,210,255,0.5)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(800, 130); ctx.lineTo(800, 350); ctx.moveTo(700, 240); ctx.lineTo(900, 240); ctx.stroke();
  ctx.fillStyle = '#dfe9ff';
  ctx.beginPath(); ctx.arc(760, 180, 16, 0, Math.PI * 2); ctx.fill(); // the moon
  drawRain(ctx, time, 700, 130, 200, 220);
  // Shelf for the oil can, and the hook for the brass key.
  ctx.fillStyle = '#7a5230';
  ctx.fillRect(250, 420, 170, 14);
  ctx.fillStyle = '#8a6b45';
  ctx.beginPath(); ctx.arc(640, 300, 8, 0, Math.PI * 2); ctx.fill();
  // Rug and floorboards.
  ctx.fillStyle = '#4a2f1c';
  ctx.fillRect(0, FLOOR_Y, VIEW_W, VIEW_H - FLOOR_Y);
  ctx.fillStyle = '#7d2f2f';
  ctx.beginPath(); ctx.ellipse(640, 640, 260, 26, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#c9a86a'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.ellipse(640, 640, 220, 18, 0, 0, Math.PI * 2); ctx.stroke();
}

function paintCliff(ctx, time) {
  // A storm night: black sea, grey sky, rain, the lighthouse ahead.
  const sky = ctx.createLinearGradient(0, 0, 0, 420);
  sky.addColorStop(0, '#0a0d1f');
  sky.addColorStop(1, '#232c4a');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, VIEW_W, 430);
  ctx.fillStyle = '#dfe9ff';
  ctx.beginPath(); ctx.arc(1050, 110, 20, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(223,233,255,0.25)';
  ctx.beginPath(); ctx.arc(1050, 110, 44, 0, Math.PI * 2); ctx.fill();
  // The sea, heaving.
  const sea = ctx.createLinearGradient(0, 430, 0, FLOOR_Y);
  sea.addColorStop(0, '#16283e');
  sea.addColorStop(1, '#0a1424');
  ctx.fillStyle = sea;
  ctx.fillRect(0, 430, VIEW_W, FLOOR_Y - 430);
  ctx.strokeStyle = 'rgba(160,200,255,0.35)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 5; i++) {
    const y = 452 + i * 26;
    ctx.beginPath();
    for (let x = 0; x <= VIEW_W; x += 40) {
      const yy = y + Math.sin(x / 90 + time * 2 + i * 2) * 5;
      if (x === 0) ctx.moveTo(x, yy); else ctx.lineTo(x, yy);
    }
    ctx.stroke();
  }
  // The cliff path and the lighthouse tower (dark — its lamp is out).
  ctx.fillStyle = '#3d3a33';
  ctx.beginPath();
  ctx.moveTo(0, FLOOR_Y);
  ctx.lineTo(0, 520); ctx.lineTo(420, 480); ctx.lineTo(760, 500);
  ctx.lineTo(1080, 540); ctx.lineTo(VIEW_W, 520); ctx.lineTo(VIEW_W, FLOOR_Y);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#2e2b26';
  ctx.fillRect(560, 180, 200, 330);
  ctx.fillStyle = '#e8e0cc';
  ctx.fillRect(560, 180, 200, 34);
  ctx.fillRect(560, 300, 200, 26);
  ctx.fillStyle = '#1c2733';
  ctx.fillRect(600, 120, 120, 62);
  ctx.fillStyle = '#5a6a7a'; // unlit lamp glass: cold, grey
  ctx.fillRect(616, 132, 88, 38);
  ctx.fillStyle = '#8a2f2f';
  ctx.beginPath(); ctx.moveTo(590, 122); ctx.lineTo(730, 122); ctx.lineTo(660, 84); ctx.closePath(); ctx.fill();
  // The gull's nest in the rocks, left; the broken fence, right.
  ctx.fillStyle = '#4a3a26';
  ctx.beginPath(); ctx.ellipse(260, 360, 70, 22, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#6b5636'; ctx.lineWidth = 3;
  for (let i = 0; i < 5; i++) {
    ctx.beginPath();
    ctx.moveTo(200 + i * 30, 348);
    ctx.quadraticCurveTo(210 + i * 30, 330, 230 + i * 30, 350);
    ctx.stroke();
  }
  ctx.strokeStyle = '#7a6a4a'; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(980, 560); ctx.lineTo(980, 430); ctx.moveTo(1080, 560); ctx.lineTo(1080, 440); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(960, 470); ctx.lineTo(1100, 480); ctx.moveTo(960, 510); ctx.lineTo(1050, 520); ctx.stroke();
  // Signpost, far left.
  ctx.fillStyle = '#5a4630';
  ctx.fillRect(132, 430, 12, 110);
  ctx.fillRect(96, 420, 90, 26);
  // Rain over everything.
  drawRain(ctx, time, 0, 0, VIEW_W, FLOOR_Y);
  ctx.fillStyle = '#2a2620';
  ctx.fillRect(0, FLOOR_Y, VIEW_W, VIEW_H - FLOOR_Y);
}

function paintLampRoom(ctx, state, time) {
  // Round lamp room: brass, glass, and the great lens in the middle.
  const wall = ctx.createRadialGradient(640, 320, 60, 640, 320, 700);
  wall.addColorStop(0, '#4a3b28');
  wall.addColorStop(1, '#241a10');
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, VIEW_W, FLOOR_Y);
  // Round storm windows on both sides.
  for (const wx of [150, 1130]) {
    ctx.fillStyle = '#16233d';
    ctx.beginPath(); ctx.arc(wx, 300, 86, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#8a6b45'; ctx.lineWidth = 8;
    ctx.beginPath(); ctx.arc(wx, 300, 86, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = 'rgba(180,210,255,0.5)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(wx - 86, 300); ctx.lineTo(wx + 86, 300); ctx.moveTo(wx, 214); ctx.lineTo(wx, 386); ctx.stroke();
    ctx.fillStyle = '#dfe9ff';
    ctx.beginPath(); ctx.arc(wx - 30, 260, 12, 0, Math.PI * 2); ctx.fill();
  }
  // The great lamp: brass base, glass lens, and its beam when lit.
  const lit = state.flags.lampLit;
  if (lit) {
    const beam = ctx.createLinearGradient(640, 300, 1180, 300);
    beam.addColorStop(0, 'rgba(255,220,120,0.55)');
    beam.addColorStop(1, 'rgba(255,220,120,0)');
    ctx.fillStyle = beam;
    ctx.beginPath(); ctx.moveTo(640, 260); ctx.lineTo(1180, 180); ctx.lineTo(1180, 380); ctx.lineTo(640, 340); ctx.closePath(); ctx.fill();
    const glow = ctx.createRadialGradient(640, 300, 10, 640, 300, 260);
    glow.addColorStop(0, 'rgba(255,230,150,0.8)');
    glow.addColorStop(1, 'rgba(255,230,150,0)');
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(640, 300, 260, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = '#8a6b2f';
  ctx.fillRect(560, 470, 160, 40);
  ctx.fillStyle = '#a8873c';
  ctx.fillRect(580, 380, 120, 95);
  ctx.fillStyle = lit ? '#ffe9a0' : '#9fb2c8';
  ctx.beginPath(); ctx.arc(640, 300, 82, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#6b4d1f'; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.arc(640, 300, 82, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.arc(640, 300, 58, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(640, 218); ctx.lineTo(640, 382); ctx.moveTo(558, 300); ctx.lineTo(722, 300); ctx.stroke();
  ctx.fillStyle = lit ? '#fff6c8' : '#c8d4e0';
  ctx.beginPath(); ctx.arc(640, 300, 30, 0, Math.PI * 2); ctx.fill();
  // The lens crank, left, on its pedestal — it spins faster once turned.
  ctx.fillStyle = '#5a4630';
  ctx.fillRect(180, 420, 60, 90);
  ctx.strokeStyle = '#a8873c'; ctx.lineWidth = 8;
  const crankSpeed = state.flags.crankTurned ? 2 : 0.4;
  ctx.beginPath(); ctx.arc(210, 410, 34, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(210, 410);
  ctx.lineTo(210 + Math.cos(time * crankSpeed) * 34, 410 + Math.sin(time * crankSpeed) * 34);
  ctx.stroke();
  ctx.fillStyle = '#3a2a18';
  ctx.fillRect(0, FLOOR_Y, VIEW_W, VIEW_H - FLOOR_Y);
}

// A soft dark edge so the painted scene holds a focal point in the middle.
function drawVignette(ctx) {
  const v = ctx.createRadialGradient(640, 320, 320, 640, 320, 760);
  v.addColorStop(0, 'rgba(0,0,0,0)');
  v.addColorStop(1, 'rgba(0,0,0,0.28)');
  ctx.fillStyle = v;
  ctx.fillRect(0, 0, VIEW_W, FLOOR_Y);
}

// ---------------------------------------------------------------- rain

function drawRain(ctx, time, x, y, w, h) {
  ctx.strokeStyle = 'rgba(190,210,255,0.35)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  for (let i = 0; i < 40; i++) {
    const rx = x + ((i * 173 + time * 260) % (w + 40)) - 20;
    const ry = y + ((i * 97 + time * 420) % (h + 40)) - 20;
    ctx.moveTo(rx, ry);
    ctx.lineTo(rx - 6, ry + 16);
  }
  ctx.stroke();
}

// ---------------------------------------------------------------- people

function drawPeople(ctx, state, time) {
  if (state.scene === 'cottage') drawMarlow(ctx, time);
  drawWren(ctx, state, time);
}

/** Marlow, the old sailor, dozing by the fire in his chair. */
function drawMarlow(ctx, time) {
  const bob = Math.sin(time * 1.2) * 2;
  // Chair.
  ctx.fillStyle = '#4a2f1c';
  ctx.fillRect(880, 420, 130, 90);
  ctx.fillRect(880, 330, 20, 100);
  // Body: navy coat.
  ctx.fillStyle = '#22344d';
  ctx.beginPath();
  ctx.moveTo(900, 510);
  ctx.quadraticCurveTo(895, 420, 945, 415 + bob);
  ctx.quadraticCurveTo(995, 420, 990, 510);
  ctx.closePath(); ctx.fill();
  // White beard and head.
  ctx.fillStyle = '#e8dcc8';
  ctx.beginPath(); ctx.arc(945, 385 + bob, 30, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#f2f2f2';
  ctx.beginPath();
  ctx.moveTo(920, 395 + bob);
  ctx.quadraticCurveTo(945, 440 + bob, 970, 395 + bob);
  ctx.quadraticCurveTo(945, 410 + bob, 920, 395 + bob);
  ctx.fill();
  // Sailor's cap.
  ctx.fillStyle = '#1c2733';
  ctx.beginPath(); ctx.ellipse(945, 362 + bob, 32, 12, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillRect(913, 356 + bob, 64, 8);
}

/** Wren, the apprentice, in her yellow oilskin coat — bright on purpose,
 *  so she reads by silhouette against every dark background. */
function drawWren(ctx, state, time) {
  const p = state.player;
  const bob = p.walking ? Math.abs(Math.sin(time * 10)) * 4 : Math.sin(time * 2) * 1.5;
  const x = p.x;
  const y = p.y - bob;
  // Shadow.
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath(); ctx.ellipse(p.x, p.y + 52, 30, 7, 0, 0, Math.PI * 2); ctx.fill();
  // Coat: a bright yellow bell shape.
  ctx.fillStyle = '#f2c230';
  ctx.beginPath();
  ctx.moveTo(x - 26, y + 50);
  ctx.quadraticCurveTo(x - 30, y - 6, x, y - 12);
  ctx.quadraticCurveTo(x + 30, y - 6, x + 26, y + 50);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#b98a12'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(x - 26, y + 50); ctx.lineTo(x + 26, y + 50); ctx.stroke();
  // Hood and face, turned the way she walks.
  ctx.fillStyle = '#f2c230';
  ctx.beginPath(); ctx.arc(x, y - 18, 20, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#f0c8a0';
  ctx.beginPath(); ctx.arc(x + p.face * 4, y - 16, 13, 0, Math.PI * 2); ctx.fill();
  // Boots.
  ctx.fillStyle = '#3a2a18';
  ctx.fillRect(x - 18, y + 46, 14, 8);
  ctx.fillRect(x + 4, y + 46, 14, 8);
}

// ---------------------------------------------------------------- hotspots

function drawHotspots(ctx, state, time, hover) {
  const spots = visibleHotspots(state);
  const pulse = 0.55 + 0.45 * Math.sin((time / GLOW_PERIOD) * Math.PI * 2);
  for (let i = 0; i < spots.length; i++) {
    const h = spots[i];
    const isHover = hover && hover.id === h.id;
    const isFocus = state.focusIndex === i;
    const alpha = isHover || isFocus ? 0.95 : 0.35 + 0.3 * pulse;
    ctx.strokeStyle = `rgba(255,215,106,${alpha})`;
    ctx.lineWidth = isHover || isFocus ? 4 : 3;
    ctx.beginPath(); ctx.arc(h.x, h.y, h.r * (isHover ? 1.08 : 1), 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = `rgba(255,215,106,${alpha * 0.12})`;
    ctx.beginPath(); ctx.arc(h.x, h.y, h.r, 0, Math.PI * 2); ctx.fill();
    // A small dot at the centre so the spot reads as a thing, not a circle.
    ctx.fillStyle = `rgba(255,215,106,${alpha})`;
    ctx.beginPath(); ctx.arc(h.x, h.y, 4, 0, Math.PI * 2); ctx.fill();
    if (isHover || isFocus) drawHotspotLabel(ctx, h);
  }
}

function drawHotspotLabel(ctx, h) {
  ctx.font = 'bold 17px Georgia, serif';
  const w = ctx.measureText(h.label).width + 24;
  const x = Math.max(8, Math.min(VIEW_W - w - 8, h.x - w / 2));
  const y = Math.max(8, h.y - h.r - 36);
  ctx.fillStyle = 'rgba(10,12,24,0.88)';
  roundRect(ctx, x, y, w, 28, 7); ctx.fill();
  ctx.strokeStyle = '#ffd76a'; ctx.lineWidth = 1.5;
  roundRect(ctx, x, y, w, 28, 7); ctx.stroke();
  ctx.fillStyle = '#ffe9a0';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(h.label, x + w / 2, y + 15);
}

// ---------------------------------------------------------------- chrome

function drawSceneTitle(ctx, state) {
  ctx.font = 'italic 20px Georgia, serif';
  ctx.textAlign = 'left'; ctx.textBaseline = 'top';
  ctx.fillStyle = 'rgba(255,233,160,0.85)';
  ctx.fillText(SCENES[state.scene].title, 24, 18);
  ctx.font = '14px Georgia, serif';
  ctx.fillStyle = 'rgba(255,255,255,0.45)';
  ctx.fillText('The Last Light of Gull Rock', 24, 46);
}

function drawDialogueBar(ctx, state) {
  const d = state.dialogue;
  if (!d) return;
  ctx.fillStyle = 'rgba(8,10,22,0.88)';
  roundRect(ctx, 24, DIALOGUE_Y, VIEW_W - 48, 74, 10); ctx.fill();
  ctx.strokeStyle = '#8a6b45'; ctx.lineWidth = 1.5;
  roundRect(ctx, 24, DIALOGUE_Y, VIEW_W - 48, 74, 10); ctx.stroke();
  ctx.textAlign = 'left'; ctx.textBaseline = 'top';
  ctx.font = 'bold 16px Georgia, serif';
  ctx.fillStyle = '#ffd76a';
  ctx.fillText(d.speaker, 44, DIALOGUE_Y + 10);
  ctx.font = '17px Georgia, serif';
  ctx.fillStyle = '#f2ead8';
  wrapText(ctx, d.text, 44, DIALOGUE_Y + 32, VIEW_W - 92, 22);
}

function drawInventoryStrip(ctx, state) {
  ctx.fillStyle = '#141824';
  ctx.fillRect(0, INVENTORY_Y, VIEW_W, VIEW_H - INVENTORY_Y);
  ctx.strokeStyle = '#3a4258'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(0, INVENTORY_Y); ctx.lineTo(VIEW_W, INVENTORY_Y); ctx.stroke();
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.fillStyle = '#9aa5c0';
  ctx.fillText('Satchel', 24, INVENTORY_Y + 40);
  state.inventory.forEach((id, i) => {
    const x = 120 + i * 76;
    const y = INVENTORY_Y + 10;
    const selected = state.selected === id;
    ctx.fillStyle = selected ? '#3a2f12' : '#1e2436';
    roundRect(ctx, x, y, 64, 60, 8); ctx.fill();
    ctx.strokeStyle = selected ? '#ffd76a' : '#4a5468';
    ctx.lineWidth = selected ? 3 : 1.5;
    roundRect(ctx, x, y, 64, 60, 8); ctx.stroke();
    drawItemIcon(ctx, ITEMS[id].icon, x + 32, y + 26, 1);
    ctx.font = '12px Georgia, serif';
    ctx.fillStyle = '#dfe4f0';
    ctx.textAlign = 'center';
    ctx.fillText(itemName(id), x + 32, y + 52);
  });
  if (state.inventory.length === 0) {
    ctx.font = 'italic 14px Georgia, serif';
    ctx.fillStyle = '#6a7488';
    ctx.textAlign = 'left';
    ctx.fillText('Empty — click glowing things to pick them up.', 120, INVENTORY_Y + 40);
  }
  ctx.textAlign = 'right';
  ctx.font = '13px Georgia, serif';
  ctx.fillStyle = '#6a7488';
  ctx.fillText('Click a satchel item, then a glowing spot, to use it.  Tab + Enter work too.', VIEW_W - 24, INVENTORY_Y + 40);
}

function drawEnding(ctx, state, time) {
  ctx.fillStyle = 'rgba(4,6,16,0.72)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  const glow = 0.7 + 0.3 * Math.sin(time * 2);
  ctx.fillStyle = `rgba(255,220,120,${glow})`;
  ctx.beginPath(); ctx.arc(640, 250, 90, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#fff6c8';
  ctx.beginPath(); ctx.arc(640, 250, 46, 0, Math.PI * 2); ctx.fill();
  ctx.textAlign = 'center';
  ctx.font = 'bold 44px Georgia, serif';
  ctx.fillStyle = '#ffe9a0';
  ctx.fillText('The Light Is Back', 640, 380);
  ctx.font = '19px Georgia, serif';
  ctx.fillStyle = '#f2ead8';
  wrapText(ctx, 'Gull Rock burns bright over the storm, and the ship turns away from the rocks. Wren did it — keeper of the light, at last.', 640, 440, 760, 28, true);
  ctx.font = 'italic 16px Georgia, serif';
  ctx.fillStyle = '#9aa5c0';
  ctx.fillText('Click anywhere to play again.', 640, 540);
}

// ---------------------------------------------------------------- item icons

/** Draw one inventory / hotspot item icon, centred at (x, y), scaled by k. */
export function drawItemIcon(ctx, icon, x, y, k) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(k, k);
  if (icon === 'oilCan') {
    ctx.fillStyle = '#c0392b';
    roundRect(ctx, -14, -8, 26, 22, 4); ctx.fill();
    ctx.fillStyle = '#96281b';
    ctx.fillRect(-14, -8, 26, 6);
    ctx.strokeStyle = '#7b241c'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(12, -2); ctx.lineTo(22, -12); ctx.stroke();
    ctx.fillStyle = '#e8e0cc';
    ctx.fillRect(-4, -14, 8, 7);
  } else if (icon === 'brassKey') {
    ctx.strokeStyle = '#d8b25a'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(-8, 0, 8, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(20, 0); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(14, 0); ctx.lineTo(14, 8); ctx.moveTo(20, 0); ctx.lineTo(20, 8); ctx.stroke();
  } else if (icon === 'matches') {
    ctx.fillStyle = '#b03a2e';
    roundRect(ctx, -16, -10, 32, 20, 3); ctx.fill();
    ctx.fillStyle = '#f2ead8';
    ctx.fillRect(-16, -3, 32, 6);
    ctx.strokeStyle = '#f2c230'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(-10, -16); ctx.lineTo(-10, -10); ctx.moveTo(-2, -16); ctx.lineTo(-2, -10); ctx.stroke();
  } else if (icon === 'lamp') {
    ctx.fillStyle = '#ffe9a0';
    ctx.beginPath(); ctx.arc(0, 0, 12, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#a8873c'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(0, 0, 17, 0, Math.PI * 2); ctx.stroke();
  } else if (icon === 'talk') {
    ctx.fillStyle = '#f2ead8';
    ctx.beginPath(); ctx.arc(0, -2, 11, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#22344d';
    ctx.font = 'bold 13px Georgia, serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('?', 0, -1);
  } else if (icon === 'door') {
    ctx.fillStyle = '#8a6b45';
    ctx.fillRect(-12, -16, 24, 32);
    ctx.fillStyle = '#5a4630';
    ctx.fillRect(-12, -16, 24, 5);
    ctx.fillStyle = '#ffd76a';
    ctx.beginPath(); ctx.arc(6, 0, 3, 0, Math.PI * 2); ctx.fill();
  } else if (icon === 'crank') {
    ctx.strokeStyle = '#a8873c'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(0, 0, 12, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(10, -8); ctx.stroke();
  } else {
    // 'look' and anything else: a plain eye-catching mark.
    ctx.fillStyle = '#f2ead8';
    ctx.beginPath(); ctx.arc(0, 0, 10, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#22344d';
    ctx.font = 'bold 12px Georgia, serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('!', 0, 1);
  }
  ctx.restore();
}

// ---------------------------------------------------------------- helpers

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

/** Word-wrap `text` inside `maxWidth`, starting at (x, y), line height `lh`. */
function wrapText(ctx, text, x, y, maxWidth, lh, centred = false) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  ctx.textAlign = centred ? 'center' : 'left';
  ctx.textBaseline = 'top';
  lines.forEach((l, i) => ctx.fillText(l, centred ? VIEW_W / 2 : x, y + i * lh));
}
