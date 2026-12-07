// dialogue.js — every line anybody says, chosen by what the player has
// already done. Marlow remembers: his lines change as the story moves, so
// talking to him twice is never the same conversation twice.
//
// Note the shape: `marlowLine` returns lines starting with 'Marlow: '
// because main.js strips that prefix when it sets the speaker; the LINES
// below carry no speaker prefix at all — the dialogue bar prints the
// speaker's name above the line, so a prefix here would print it twice.

/** What Marlow the old sailor says when you talk to him. */
export function marlowLine(state) {
  const f = state.flags;
  if (f.lampLit) {
    return 'Marlow: There she burns! Look at her go, lad. The ship will see us now. Your grandfather would be proud.';
  }
  if (f.doorUnlocked) {
    return 'Marlow: You got the door open? Then be quick — oil in the lamp, match to the wick. The ship is nearly on the rocks.';
  }
  if (f.matchesTaken) {
    return 'Marlow: Matches, good. Now the lamp needs oil, and oil needs the can from my shelf. You have it? Then run, lad, run.';
  }
  if (f.keyTaken) {
    return 'Marlow: Aye, that key opens the lighthouse door. And listen — the gulls stole my matches. Check their nest on the cliff path.';
  }
  if (f.metMarlow) {
    return 'Marlow: Still here? The lamp needs oil and a flame. Oil can is on the shelf, key is on the hook. Go on, now.';
  }
  return 'Marlow: So the lamp went dark on your first night, eh? No shame in it. Oil can on the shelf, brass key on the hook — and my matches are out with the gulls.';
}

/** One-line reactions for examining things, taking things, and failed uses. */
export const LINES = {
  oilCanTaken: 'The oil can — half full, smells of kerosene. This is what the lamp is thirsty for.',
  oilCanAgain: 'The shelf is empty now. Just dust and a dead spider.',
  brassKeyTaken: 'The brass key, heavy and cold. It has to open the lighthouse door.',
  brassKeyAgain: 'The hook is bare. The key is in my pocket where it belongs.',
  doorToCliff: 'Out into the storm, then. The cliff path to the lighthouse.',
  nestEmpty: 'The nest is empty now — just wet twigs and one white feather.',
  matchesTaken: 'Matches! Dry ones, somehow. The gulls hoard the strangest things.',
  nestBeforeHint: 'A gull’s nest, wedged in the rock. Something small and boxy glints inside…',
  doorLocked: 'Locked fast. The lighthouse door wants the brass key.',
  doorUnlocked: 'The key turns! The door groans open. Up the stairs to the lamp room.',
  doorOpen: 'The door stands open. The lamp room is up the spiral stair.',
  fence: 'The old fence, half eaten by salt. Beyond it, nothing but black water and the rocks.',
  signpost: 'The signpost reads: GULL ROCK LIGHT — 1887. The paint is peeling, the light is not.',
  lampNeedsOil: 'The great lamp is dry as bone. It needs oil before any match will help.',
  lampOiled: 'Oil glugs into the lamp. Now — a flame.',
  lampNeedsMatches: 'The lamp is oiled and ready. But my pockets hold no flame. Matches… where are the matches?',
  lampLit: 'The match catches — and the great lens wakes. Light pours out over the black water!',
  crank: 'The crank turns the lens, slow and smooth. It will throw the light far tonight.',
  crankAgain: 'The lens is already turning as fast as it should. No need to force it.',
  windowFar: 'Through the glass: a ship’s lights, still far out, crawling toward the rocks.',
  windowNear: 'The ship is close now — too close. Her lights pitch in the swell. Hurry.',
  windowSafe: 'The ship is turning! Her lights swing away from the rocks. She saw us. She saw the light!',
  wrongUse: 'That won’t help here.',
  wrongItem: 'No — that belongs somewhere else.',
  win: 'The light is back. Gull Rock burns bright over the storm, and the ship turns away from the rocks. Wren did it — keeper of the light, at last.',
};
