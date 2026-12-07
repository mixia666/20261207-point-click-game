// main.js — the game itself: the loop, the walk-then-act rule, and every
// puzzle answer. It owns the state and hands painting to render.js.
//
// The one rule that shapes the feel: a click never acts at once. Wren
// walks over to what you clicked, and only when she arrives does the
// thing happen — walking and using answer together, like the old games.
// Clicks that arrive mid-walk are ignored rather than cancelling her,
// so a hurried player never loses the action she was already doing.

import { VIEW_W, WALK_SPEED, SHIP_DUE_MOVES } from './config.js';
import { createState, hasItem, addItem, say, countMove, itemName } from './state.js';
import { SCENES, visibleHotspots } from './scenes.js';
import { marlowLine, LINES } from './dialogue.js';
import { render } from './render.js';
import { bindInput, hotspotAt, inventorySlotAt } from './input.js';
import { applyShotPreset, installTestHooks } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusLine = document.getElementById('status');

/** The one game object: state, rules and the frame loop. */
export const game = {
  state: createState(),
  hover: null,
  time: 0,
  frozenTime: null, // set by ?shot= so screenshots are deterministic
  lastStamp: 0,

  start() {
    bindInput(canvas, this);
    const params = new URLSearchParams(location.search);
    if (params.has('shot')) {
      this.frozenTime = 1.7; // a fixed moment: same rain, same glow, every shot
      applyShotPreset(this, params.get('shot'));
    }
    installTestHooks(this, params);
    requestAnimationFrame((t) => this.frame(t));
  },

  frame(stamp) {
    const dt = this.lastStamp ? Math.min(0.05, (stamp - this.lastStamp) / 1000) : 0.016;
    this.lastStamp = stamp;
    if (this.frozenTime === null) this.time += dt;
    else this.time = this.frozenTime;
    this.stepWalk(dt);
    render(ctx, this.state, this.time, this.hover);
    const d = this.state.dialogue;
    if (d) statusLine.textContent = `${d.speaker}: ${d.text}`;
    requestAnimationFrame((t) => this.frame(t));
  },

  // ------------------------------------------------------------ walking

  /** Walk Wren to (x, y), then run `then`. Walking and using answer at once. */
  walkTo(x, then) {
    const s = this.state;
    s.player.walking = true;
    s.walk = { x: Math.max(40, Math.min(VIEW_W - 40, x)), then };
  },

  stepWalk(dt) {
    const s = this.state;
    if (!s.walk) return;
    const p = s.player;
    const dx = s.walk.x - p.x;
    const step = WALK_SPEED * dt;
    if (Math.abs(dx) <= step) {
      p.x = s.walk.x;
      p.walking = false;
      const then = s.walk.then;
      s.walk = null;
      if (then) then();
    } else {
      p.x += Math.sign(dx) * step;
      p.face = Math.sign(dx);
      p.walking = true;
    }
  },

  // ------------------------------------------------------------ input

  onHover(point) {
    this.hover = hotspotAt(this.state, point.x, point.y);
    canvas.style.cursor = this.hover ? 'pointer' : 'default';
  },

  onClick(point) {
    const s = this.state;
    if (s.won) {
      // The ending screen: any click starts the story over.
      this.state = createState();
      this.hover = null;
      return;
    }
    const slot = inventorySlotAt(s, point.x, point.y);
    if (slot >= 0) {
      this.selectInventory(slot);
      return;
    }
    // Never cancel a walk she is already on: the action she was sent to
    // do still happens when she arrives.
    if (s.walk) return;
    const h = hotspotAt(s, point.x, point.y);
    if (h) {
      this.activateHotspot(h);
      return;
    }
    // Clicking bare floor: Wren just walks there.
    this.walkTo(point.x, null);
  },

  onEscape() {
    const s = this.state;
    if (s.selected) s.selected = null;
    else if (s.dialogue) s.dialogue = null;
  },

  cycleFocus(dir) {
    const spots = visibleHotspots(this.state);
    if (spots.length === 0) return;
    const cur = this.state.focusIndex ?? -1;
    this.state.focusIndex = (cur + dir + spots.length) % spots.length;
    const h = spots[this.state.focusIndex];
    say(this.state, 'Wren', h.label);
  },

  activateFocused() {
    const spots = visibleHotspots(this.state);
    const h = spots[this.state.focusIndex ?? 0];
    if (h && !this.state.walk) this.activateHotspot(h);
  },

  selectInventory(index) {
    const s = this.state;
    const id = s.inventory[index];
    if (!id) return;
    s.selected = s.selected === id ? null : id;
    if (s.selected) {
      say(s, 'Wren', `Holding the ${itemName(id).toLowerCase()} — click a glowing spot to use it.`);
    }
  },

  // ------------------------------------------------------------ actions

  /** Click a hotspot: walk over to it, then do its thing. */
  activateHotspot(h) {
    this.walkTo(h.x, () => this.doHotspot(h));
  },

  doHotspot(h) {
    const s = this.state;
    const used = s.selected;
    s.selected = null;
    // Using a held item on a spot that takes it.
    if (used && h.accepts.includes(used)) {
      this.useItemOn(used, h);
      return;
    }
    if (used) {
      say(s, 'Wren', LINES.wrongItem);
      return;
    }
    switch (h.id) {
      case 'oilCan': this.takeOilCan(); break;
      case 'brassKey': this.takeBrassKey(); break;
      case 'marlow': this.talkToMarlow(); break;
      case 'door': this.goToScene('cliff'); break;
      case 'nest': this.takeMatches(); break;
      case 'lighthouseDoor': this.openLighthouseDoor(); break;
      case 'fence': say(s, 'Wren', LINES.fence); break;
      case 'signpost': say(s, 'Wren', LINES.signpost); break;
      case 'lamp': this.useLamp(); break;
      case 'crank': this.turnCrank(); break;
      case 'window': this.lookOutWindow(); break;
      default: say(s, 'Wren', LINES.wrongUse);
    }
    countMove(s);
  },

  /** Use a selected inventory item on a hotspot that accepts it. */
  useItemOn(item, h) {
    if (h.id === 'lighthouseDoor' && item === 'brassKey') {
      this.openLighthouseDoor();
    } else if (h.id === 'lamp' && item === 'oilCan') {
      this.oilTheLamp();
    } else if (h.id === 'lamp' && item === 'matches') {
      this.lightTheLamp();
    }
    countMove(this.state);
  },

  // ------------------------------------------------------------ the story

  takeOilCan() {
    const s = this.state;
    s.flags.oilTaken = true;
    addItem(s, 'oilCan');
    say(s, 'Wren', LINES.oilCanTaken);
  },

  takeBrassKey() {
    const s = this.state;
    s.flags.keyTaken = true;
    addItem(s, 'brassKey');
    say(s, 'Wren', LINES.brassKeyTaken);
  },

  talkToMarlow() {
    const s = this.state;
    // Marlow remembers: the line depends on what you have already done.
    say(s, 'Marlow', marlowLine(s).replace(/^Marlow: /, ''));
    if (!s.flags.metMarlow) {
      s.flags.metMarlow = true;
      s.flags.nestHint = true;
    }
  },

  takeMatches() {
    const s = this.state;
    s.flags.matchesTaken = true;
    addItem(s, 'matches');
    say(s, 'Wren', LINES.matchesTaken);
  },

  openLighthouseDoor() {
    const s = this.state;
    if (s.flags.doorUnlocked) {
      say(s, 'Wren', LINES.doorOpen);
      this.goToScene('lamp');
      return;
    }
    if (!hasItem(s, 'brassKey')) {
      say(s, 'Wren', LINES.doorLocked);
      return;
    }
    s.flags.doorUnlocked = true;
    say(s, 'Wren', LINES.doorUnlocked);
    this.goToScene('lamp');
  },

  oilTheLamp() {
    const s = this.state;
    if (s.flags.lampOiled) {
      say(s, 'Wren', LINES.lampNeedsMatches);
      return;
    }
    s.flags.lampOiled = true;
    say(s, 'Wren', LINES.lampOiled);
  },

  lightTheLamp() {
    const s = this.state;
    if (!s.flags.lampOiled) {
      say(s, 'Wren', LINES.lampNeedsOil);
      return;
    }
    if (!hasItem(s, 'matches')) {
      say(s, 'Wren', LINES.lampNeedsMatches);
      return;
    }
    s.flags.lampLit = true;
    s.won = true;
    say(s, 'Wren', LINES.lampLit);
  },

  /** Clicking the lamp does the obvious thing with what you carry. */
  useLamp() {
    const s = this.state;
    if (!s.flags.lampOiled) {
      if (hasItem(s, 'oilCan')) this.oilTheLamp();
      else say(s, 'Wren', LINES.lampNeedsOil);
      return;
    }
    this.lightTheLamp();
  },

  turnCrank() {
    const s = this.state;
    if (s.flags.crankTurned) {
      say(s, 'Wren', LINES.crankAgain);
      return;
    }
    s.flags.crankTurned = true;
    say(s, 'Wren', LINES.crank);
  },

  lookOutWindow() {
    const s = this.state;
    if (s.flags.lampLit) say(s, 'Wren', LINES.windowSafe);
    else if (s.moves >= SHIP_DUE_MOVES) say(s, 'Wren', LINES.windowNear);
    else say(s, 'Wren', LINES.windowFar);
  },

  goToScene(name) {
    const s = this.state;
    s.scene = name;
    const at = SCENES[name].enterAt;
    s.player.x = at.x;
    s.player.y = at.y;
    s.player.face = 1;
    s.player.walking = false;
    s.walk = null;
    s.focusIndex = null;
    if (name === 'cliff') say(s, 'Wren', LINES.doorToCliff);
    else if (name === 'lamp') say(s, 'Wren', 'The lamp room. The great lamp stands dark in the middle of the glass.');
  },
};

game.start();
