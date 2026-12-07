// scenes.js — the three rooms of the story: what is in each one, where the
// clickable spots are, and what each spot accepts. No painting here;
// render.js draws, main.js decides what a click does. A scene is data,
// so adding a fourth room would mean adding data, not rewriting rules.

import { FLOOR_Y } from './config.js';

/**
 * A hotspot: { id, label, x, y, r, icon, show, accepts }.
 * `x, y` is the canvas point Wren walks to; `r` the click radius.
 * `show(state)` hides a spot once its job is done; `accepts` lists the
 * inventory items that do something here (others get a gentle refusal).
 */
export const SCENES = {
  cottage: {
    title: "The Keeper's Cottage",
    hotspots: [
      {
        id: 'oilCan', label: 'Oil can', icon: 'oilCan', x: 330, y: 470, r: 46,
        show: (s) => !s.flags.oilTaken, accepts: [],
      },
      {
        id: 'brassKey', label: 'Brass key', icon: 'brassKey', x: 640, y: 330, r: 40,
        show: (s) => !s.flags.keyTaken, accepts: [],
      },
      {
        id: 'marlow', label: 'Old Marlow', icon: 'talk', x: 950, y: 500, r: 70,
        show: () => true, accepts: [],
      },
      {
        id: 'door', label: 'Door to the cliff path', icon: 'door', x: 1160, y: 470, r: 60,
        show: () => true, accepts: [],
      },
    ],
    // Where Wren stands when she arrives in this scene.
    enterAt: { x: 170, y: 500 },
    floorY: FLOOR_Y,
  },

  cliff: {
    title: 'The Cliff Path',
    hotspots: [
      {
        id: 'nest', label: "Gull's nest", icon: 'matches', x: 260, y: 330, r: 52,
        show: (s) => !s.flags.matchesTaken, accepts: [],
      },
      {
        id: 'lighthouseDoor', label: 'Lighthouse door', icon: 'door', x: 660, y: 430, r: 64,
        show: () => true, accepts: ['brassKey'],
      },
      {
        id: 'fence', label: 'Broken fence', icon: 'look', x: 1020, y: 500, r: 56,
        show: () => true, accepts: [],
      },
      {
        id: 'signpost', label: 'Old signpost', icon: 'look', x: 140, y: 520, r: 48,
        show: () => true, accepts: [],
      },
    ],
    enterAt: { x: 120, y: 520 },
    floorY: FLOOR_Y,
  },

  lamp: {
    title: 'The Lamp Room',
    hotspots: [
      {
        id: 'lamp', label: 'The great lamp', icon: 'lamp', x: 640, y: 330, r: 90,
        show: () => true, accepts: ['oilCan', 'matches'],
      },
      {
        id: 'crank', label: 'Lens crank', icon: 'crank', x: 210, y: 480, r: 52,
        show: () => true, accepts: [],
      },
      {
        id: 'window', label: 'Storm window', icon: 'look', x: 1090, y: 330, r: 62,
        show: () => true, accepts: [],
      },
    ],
    enterAt: { x: 640, y: 540 },
    floorY: FLOOR_Y,
  },
};

/** The hotspots the player can click right now, in this scene. */
export function visibleHotspots(state) {
  return SCENES[state.scene].hotspots.filter((h) => h.show(state));
}

/** Find a hotspot by id in the current scene. */
export function hotspotById(state, id) {
  return SCENES[state.scene].hotspots.find((h) => h.id === id) ?? null;
}
