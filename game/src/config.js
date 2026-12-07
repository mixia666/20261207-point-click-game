// config.js — every tunable number and label of The Last Light of Gull Rock.
// One job: hold constants so the other modules never hard-code a magic number.
// Change a number here and the whole game follows: layout, speed, pacing.

export const VIEW_W = 1280;
export const VIEW_H = 720;

// Layout of the chrome around the painted scene. The scene itself lives
// above the dialogue bar; the satchel strip sits at the very bottom.
export const FLOOR_Y = 596;        // where the floor / ground line sits
export const INVENTORY_Y = 640;    // top of the inventory strip
export const DIALOGUE_Y = 556;     // top of the dialogue bar (above inventory)

// The player character walks at this speed in canvas pixels per second.
// Fast enough that crossing a room never leaves you waiting.
export const WALK_SPEED = 260;

// Hotspot glow pulse, seconds per full breath.
export const GLOW_PERIOD = 1.6;

// How far a click may land from a hotspot centre and still count.
export const HOTSPOT_HIT_SLACK = 14;

// Items the player can carry. `icon` names the painter in render.js.
export const ITEMS = {
  oilCan:  { id: 'oilCan',  name: 'Oil Can',   icon: 'oilCan',  blurb: 'A red oil can, still half full.' },
  brassKey:{ id: 'brassKey',name: 'Brass Key', icon: 'brassKey',blurb: 'Heavy brass, cold as the sea.' },
  matches: { id: 'matches', name: 'Matches',   icon: 'matches', blurb: 'A dry box of matches. Just a few left.' },
};

// Scene ids, in story order: cottage, then the cliff path, then the lamp room.
export const SCENES = ['cottage', 'cliff', 'lamp'];

// The ship is "due" after this many player moves; the window text changes
// with it, so dawdling has a voice even though it never blocks the win.
export const SHIP_DUE_MOVES = 6;
