// shots.js — the two ways the game is driven without a human hand:
//   ?shot=<name>  sets a fixed story moment for a screenshot,
//   ?autotest=1   plays the whole game with real clicks and reports.
//
// Neither is part of the game the player sees: they only run when the
// address bar asks for them, and the shipped game plays the same either way.
// The screenshots are real renders of this code in a browser, never edited.

import { say, addItem } from './state.js';
import { LINES, marlowLine } from './dialogue.js';
import { visibleHotspots } from './scenes.js';

/** Put the game into a fixed, photogenic story moment. */
export function applyShotPreset(game, name) {
  const s = game.state;
  if (name === 'cover') {
    // The cottage, mid-story: oil can and brass key in the satchel,
    // Marlow talking, Wren standing by him, hotspots glowing.
    addItem(s, 'oilCan');
    addItem(s, 'brassKey');
    s.flags.oilTaken = true;
    s.flags.keyTaken = true;
    s.flags.metMarlow = true;
    s.player.x = 880;
    s.player.y = 500;
    say(s, 'Marlow', marlowLine(s).replace(/^Marlow: /, ''));
  } else if (name === 'cliff') {
    // The storm path: matches rescued, the lighthouse door ahead.
    addItem(s, 'oilCan');
    addItem(s, 'brassKey');
    addItem(s, 'matches');
    s.flags.oilTaken = true;
    s.flags.keyTaken = true;
    s.flags.matchesTaken = true;
    s.flags.nestHint = true;
    s.scene = 'cliff';
    s.player.x = 420;
    s.player.y = 520;
    say(s, 'Wren', 'The nest held matches — dry ones, somehow. The lighthouse door is just ahead.');
  } else if (name === 'lamp') {
    // The ending: the great lamp burning, the ship turning away.
    addItem(s, 'oilCan');
    addItem(s, 'brassKey');
    addItem(s, 'matches');
    s.flags.oilTaken = true;
    s.flags.keyTaken = true;
    s.flags.matchesTaken = true;
    s.flags.doorUnlocked = true;
    s.flags.lampOiled = true;
    s.flags.lampLit = true;
    s.flags.crankTurned = true;
    s.scene = 'lamp';
    s.player.x = 460;
    s.player.y = 490; // high enough that the dialogue bar never covers her
    // Lit but not "won": the beam shows and the room stays readable,
    // instead of the dark ending card covering the scene.
    s.won = false;
    say(s, 'Wren', LINES.lampLit);
  }
}

/**
 * ?autotest=1: click through the whole story the way a player would —
 * take the oil can, take the key, talk to Marlow, walk out, take the
 * matches, unlock the door, oil the lamp, light it — and write the
 * verdict into document.title and #testout so a headless browser can
 * read it back. Each step waits for Wren to finish walking, and the
 * test fails loudly if any step lands in the wrong scene.
 */
export function installTestHooks(game, params) {
  if (!params.has('autotest')) return;
  const out = document.getElementById('testout');
  const log = [];
  const note = (line) => {
    log.push(line);
    out.textContent = log.join('\n');
    document.title = log[log.length - 1];
  };
  const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

  // Click a hotspot by id, then wait until Wren has arrived and acted.
  async function clickHotspot(id) {
    const s = game.state;
    const h = visibleHotspots(s).find((spot) => spot.id === id);
    if (!h) {
      note(`FAIL no hotspot ${id} in scene ${s.scene}`);
      return false;
    }
    game.onClick({ x: h.x, y: h.y });
    for (let i = 0; i < 200; i++) {
      await sleep(50);
      if (!game.state.walk && !game.state.player.walking) break;
    }
    await sleep(120);
    note(`ok clicked ${id} scene=${game.state.scene} inv=[${game.state.inventory.join(',')}]`);
    return true;
  }

  (async () => {
    await sleep(600);
    note('autotest start');
    await clickHotspot('oilCan');
    await clickHotspot('brassKey');
    await clickHotspot('marlow');
    await clickHotspot('door');
    note(`after door scene=${game.state.scene}`);
    await clickHotspot('nest');
    await clickHotspot('lighthouseDoor');
    note(`after lighthouse door scene=${game.state.scene}`);
    await clickHotspot('lamp');
    note(`after lamp#1 oiled=${game.state.flags.lampOiled}`);
    await clickHotspot('lamp');
    note(`after lamp#2 lit=${game.state.flags.lampLit} won=${game.state.won}`);
    const s = game.state;
    const pass = s.won && s.flags.lampLit && s.inventory.length === 3 && s.scene === 'lamp';
    note(pass ? 'AUTOTEST PASS won=true' : `AUTOTEST FAIL won=${s.won} scene=${s.scene} inv=${s.inventory.length}`);
  })();
}
