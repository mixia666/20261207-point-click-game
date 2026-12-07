// state.js — the whole game state in one plain object, and the only
// functions allowed to change it. Nothing here paints or listens, so the
// rules in main.js can be read without wondering what a helper hides.

import { ITEMS } from './config.js';

/** A brand-new game: Wren, the apprentice, in the keeper's cottage. */
export function createState() {
  return {
    scene: 'cottage',
    // Where Wren stands (canvas pixels). She starts by the cottage door.
    player: { x: 170, y: 500, face: 1, walking: false },
    // A walk in progress: { x, then } — `then` runs when she arrives.
    walk: null,
    // Item ids, in the order they were picked up.
    inventory: [],
    // The inventory item the player has clicked to use, or null.
    selected: null,
    // Story flags. Marlow the sailor remembers what you did.
    flags: {
      metMarlow: false,     // talked to Marlow at least once
      keyTaken: false,      // the brass key is gone from its hook
      oilTaken: false,      // the oil can is gone from its shelf
      nestHint: false,      // Marlow told you about the gull's nest
      matchesTaken: false,  // matches rescued from the nest
      doorUnlocked: false,  // the lighthouse door stands open
      lampOiled: false,     // oil poured into the great lamp
      crankTurned: false,   // the lens crank has been turned
      lampLit: false,       // the light is back on — the win
    },
    // Current dialogue: { speaker, text } or null.
    dialogue: {
      speaker: 'Wren',
      text: 'The lamp is dark and a ship is coming. I have to get the light back on — tonight.',
    },
    // How many hotspot actions the player has finished. The ship creeps closer.
    moves: 0,
    // The end of the story.
    won: false,
    // Which hotspot the keyboard is focused on (Tab cycles), or null.
    focusIndex: null,
  };
}

export function hasItem(state, id) {
  return state.inventory.includes(id);
}

export function addItem(state, id) {
  if (!hasItem(state, id)) state.inventory.push(id);
}

export function removeItem(state, id) {
  state.inventory = state.inventory.filter((held) => held !== id);
}

export function itemName(id) {
  return ITEMS[id] ? ITEMS[id].name : id;
}

/** Say something in the dialogue bar (and the screen-reader status line). */
export function say(state, speaker, text) {
  state.dialogue = { speaker, text };
}

/** Count a finished action, so the ship's approach can be felt. */
export function countMove(state) {
  state.moves += 1;
}
