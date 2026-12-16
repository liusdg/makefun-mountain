// The pass itself: nine connected regions, one quest, gear that gates danger,
// a changed pass on the way back, and a run that ends with an outcome.
import { createRandom, questFor, GEAR, HAZARD, GEAR_BY_REGION } from './rng.js';

export const W = 34;
export const H = 13;
const ROWS = [2, 6, 10];

export function createWorld(seed) {
  const state = {
    seed,
    quest: questFor(seed),
    region: 1,
    returning: false,
    changed: false,
    hp: 12,
    maxHp: 12,
    turn: 0,
    gear: [],
    clueFound: false,
    questDone: false,
    outcome: null,
    screen: 'title',
    encounter: null,
    map: [],
    px: 2,
    py: ROWS[0],
    log: [],
  };

  function say(text) {
    state.log.unshift(text);
    if (state.log.length > 4) state.log.length = 4;
  }

  function generateRegion() {
    const r = createRandom(state.seed * 131 + state.region * 977 + (state.returning ? 7919 : 0));
    const grid = [];
    for (let y = 0; y < H; y++) grid.push(new Array(W).fill('#'));

    // Three horizontal corridors, joined by shafts: the pass reads at a glance.
    for (const y of ROWS) for (let x = 1; x < W - 1; x++) grid[y][x] = '.';
    const shafts = [5, 12, 20, 27];
    for (let i = 0; i < shafts.length; i++) {
      const x = shafts[i] + Math.floor(r() * 2);
      const a = ROWS[i % 2];
      const b = ROWS[(i % 2) + 1];
      for (let y = Math.min(a, b); y <= Math.max(a, b); y++) grid[y][x] = '.';
    }
    const inY = ROWS[Math.floor(r() * ROWS.length)];
    const outY = ROWS[Math.floor(r() * ROWS.length)];
    grid[inY][1] = '<';
    grid[outY][W - 2] = '>';

    const openCells = [];
    for (let y = 0; y < H; y++) for (let x = 3; x < W - 3; x++) {
      if (grid[y][x] === '.') openCells.push({ x, y });
    }
    const take = () => {
      const idx = Math.floor(r() * openCells.length);
      const cell = openCells.splice(idx, 1)[0] || { x: 8, y: 6 };
      return cell;
    };

    if (state.region === 2) {
      const c = take();
      grid[c.y][c.x] = '!';
    }
    const drop = GEAR_BY_REGION[state.region];
    if (drop && !state.gear.includes(drop)) {
      const c = take();
      grid[c.y][c.x] = '?';
    }
    if (state.region >= 3) {
      const hazards = ['~', 'D', 'C', 'B'];
      const count = state.returning ? 4 : 2 + (state.region % 3);
      for (let i = 0; i < count; i++) {
        const c = take();
        grid[c.y][c.x] = hazards[Math.floor(r() * hazards.length)];
      }
    }
    const foes = state.returning ? 6 : 3 + Math.floor(state.region / 3);
    for (let i = 0; i < foes; i++) {
      const c = take();
      if (c) grid[c.y][c.x] = 'm';
    }
    if (state.region === 9 && !state.returning) {
      const c = { x: W - 5, y: outY };
      grid[c.y][c.x] = state.quest.glyph;
    }
    if (state.returning) {
      // The way back is not the way up: the pass has shifted.
      let collapsed = 0;
      for (let y = 0; y < H; y++) for (let x = 4; x < W - 4; x++) {
        if (grid[y][x] === '.' && r() < 0.07) { grid[y][x] = '#'; collapsed++; }
      }
      state.changed = true;
      say(`The pass has changed behind you: ${collapsed} falls now block the old line.`);
    }
    state.map = grid;
    state.px = state.returning ? W - 3 : 2;
    state.py = state.returning ? outY : inY;
    state.encounter = null;
    return state.map;
  }

  function die() {
    state.hp = 0;
    state.outcome = 'death';
    state.screen = 'end';
    say('The mountain keeps you. The run ends here.');
  }

  function finish() {
    state.questDone = true;
    state.returning = true;
    state.region = 9;
    say(`${state.quest.name} done. Now carry it back down the changed pass.`);
    generateRegion();
  }

  function enter(cell, x, y) {
    const has = (g) => state.gear.includes(g);
    if (cell === '?' ) {
      const drop = GEAR_BY_REGION[state.region];
      if (drop && !has(drop)) {
        state.gear.push(drop);
        say(`Found ${GEAR[drop].name}: it ${GEAR[drop].hint}.`);
      }
      state.map[y][x] = '.';
    } else if (cell === '!') {
      state.clueFound = true;
      say(`TRUE CLUE: ${state.quest.clue}`);
      state.map[y][x] = '.';
    } else if (cell === 'm') {
      state.encounter = {
        title: 'A ridge stalker bars the ledge',
        options: [
          `1  Use ${has('charm') ? 'the Charm to quiet it' : 'what you carry (no Charm: risky)'}`,
          '2  Force past it  (-3 HP)',
          '3  Take the long scree  (+2 turns, -1 HP)',
        ],
        x, y,
      };
      state.screen = 'encounter';
    } else if (HAZARD[cell]) {
      const h = HAZARD[cell];
      if (has(h.gear)) {
        say(`Your ${GEAR[h.gear].name} answers the ${h.name.toLowerCase()}; you pass.`);
        state.map[y][x] = '.';
      } else {
        state.hp -= h.damage;
        say(`The ${h.name.toLowerCase()} takes ${h.damage} HP: you need ${GEAR[h.gear].name}.`);
        if (state.hp <= 0) die();
      }
    } else if (cell === state.quest.glyph && state.region === 9 && !state.questDone) {
      if (state.quest.need && !has(state.quest.need)) {
        say(`The ${state.quest.name.toLowerCase()} needs ${GEAR[state.quest.need].name} first.`);
      } else {
        finish();
      }
    } else if (cell === '>' && !state.returning && state.region < 9) {
      state.region += 1;
      say(`You climb into region ${state.region} of 9.`);
      generateRegion();
    } else if (cell === '<' && state.returning) {
      if (state.region <= 1) {
        state.outcome = 'victory';
        state.screen = 'end';
        say('You are down the mountain with the quest complete. The run is won.');
      } else {
        state.region -= 1;
        say(`Back through region ${state.region} of 9.`);
        generateRegion();
      }
    }
  }

  function step(action) {
    if (state.screen === 'end' || state.screen === 'title') return;
    state.turn += 1;
    if (state.screen === 'encounter') {
      const e = state.encounter;
      if (action === '1') {
        if (state.gear.includes('charm')) say('The Charm stills the stalker. No harm done.');
        else { state.hp -= 2; say('No Charm: the stalker rakes you for 2 HP.'); }
      } else if (action === '2') { state.hp -= 3; say('You force past. -3 HP.'); }
      else if (action === '3') { state.turn += 2; state.hp -= 1; say('The long scree costs 2 turns and 1 HP.'); }
      else return;
      state.map[e.y][e.x] = '.';
      state.encounter = null;
      state.screen = 'play';
      if (state.hp <= 0) die();
      return;
    }
    const d = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] }[action];
    if (!d) return;
    const nx = state.px + d[0];
    const ny = state.py + d[1];
    if (nx < 0 || ny < 0 || nx >= W || ny >= H) return;
    const cell = state.map[ny][nx];
    if (cell === '#') { say('Solid rock. No way through.'); return; }
    state.px = nx;
    state.py = ny;
    enter(cell, nx, ny);
  }

  function reset() {
    state.region = 1;
    state.returning = false;
    state.changed = false;
    state.hp = state.maxHp;
    state.turn = 0;
    state.gear = [];
    state.clueFound = false;
    state.questDone = false;
    state.outcome = null;
    state.encounter = null;
    state.screen = 'play';
    state.log = [];
    say(`Seed ${state.seed}. ${state.quest.text} Nine regions lie ahead.`);
    generateRegion();
  }

  generateRegion();
  return { state, step, reset, generateRegion, say };
}
