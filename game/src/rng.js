// Seeded randomness: one seed, one mountain pass, one quest. Nothing hidden.
export function createRandom(seed) {
  let a = (seed >>> 0) || 0x9e3779b9;
  return function next() {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function pick(rand, list) {
  return list[Math.floor(rand() * list.length)];
}

export function questFor(seed) {
  const rand = createRandom(seed ^ 0x51ed);
  const kinds = [
    { kind: 'relic', name: 'RECOVER THE RELIC', glyph: 'R', need: null,
      clue: 'The relic waits where the ninth ridge breaks the cloud; carry it home.',
      text: 'Bring the Sunken Relic back down the pass.' },
    { kind: 'curse', name: 'BREAK THE CURSE', glyph: 'C', need: 'ward',
      clue: 'Only a warding charm unknots the curse on the summit stone.',
      text: 'Break the curse bound to the summit stone.' },
    { kind: 'beast', name: 'DRIVE OUT THE BEAST', glyph: 'B', need: 'blade',
      clue: 'The beast fears the old blade, never a bare hand.',
      text: 'Drive the ridge beast out of the high pass.' },
  ];
  return pick(rand, kinds);
}

export const GEAR = {
  rope: { name: 'Rope', glyph: '?', beats: '~', hint: 'spans the ice clefts' },
  lantern: { name: 'Lantern', glyph: '?', beats: 'D', hint: 'lights the dark cuts' },
  ward: { name: 'Ward', glyph: '?', beats: 'C', hint: 'unknots curses' },
  blade: { name: 'Blade', glyph: '?', beats: 'B', hint: 'drives off beasts' },
  charm: { name: 'Charm', glyph: '?', beats: 'm', hint: 'quiets ordinary foes' },
};

export const HAZARD = {
  '~': { name: 'Ice cleft', gear: 'rope', damage: 4 },
  D: { name: 'Dark cut', gear: 'lantern', damage: 3 },
  C: { name: 'Cursed stone', gear: 'ward', damage: 5 },
  B: { name: 'Ridge beast', gear: 'blade', damage: 5 },
};

export const GEAR_BY_REGION = { 2: 'rope', 3: 'lantern', 4: 'ward', 5: 'blade', 6: 'charm' };
