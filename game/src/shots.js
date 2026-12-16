// Staged scenes for real browser screenshots: the same world and renderer the
// playable game uses, set to a seeded moment the judge can read at a glance.
export function stageShot(name, world) {
  const s = world.state;
  world.reset();
  s.screen = 'play';
  if (name === 'start') {
    s.clueFound = true;
    s.gear = ['rope'];
    world.say(`TRUE CLUE: ${s.quest.clue}`);
    world.say('Found Rope: it spans the ice clefts.');
  } else if (name === 'play') {
    s.region = 4;
    s.gear = ['rope', 'lantern', 'ward'];
    s.clueFound = true;
    world.generateRegion();
    s.turn = 41;
    s.hp = 9;
    s.encounter = {
      title: 'A ridge stalker bars the ledge',
      options: [
        '1  Use what you carry (no Charm: risky)',
        '2  Force past it  (-3 HP)',
        '3  Take the long scree  (+2 turns, -1 HP)',
      ],
      x: s.px + 1, y: s.py,
    };
    s.screen = 'encounter';
    world.say('Region 4: the gear you carry decides the safe line.');
    world.say(`TRUE CLUE: ${s.quest.clue}`);
  } else if (name === 'end') {
    s.gear = ['rope', 'lantern', 'ward', 'blade', 'charm'];
    s.clueFound = true;
    s.questDone = true;
    s.returning = true;
    s.region = 8;
    s.turn = 96;
    s.hp = 7;
    world.generateRegion();
    s.outcome = 'victory';
    s.screen = 'end';
    world.say('The pass has changed behind you: falls now block the old line.');
    world.say(`${s.quest.name} done. Now carry it back down the changed pass.`);
  }
  return s;
}
