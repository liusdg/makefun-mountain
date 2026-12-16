// Boot: ?shot=start|play|end with &seed=N paints a staged scene twice and
// marks window.__shotReady; otherwise the keyboard-turn loop runs the game.
import { createWorld } from './world.js';
import { createRenderer } from './render.js';
import { createInput } from './input.js';
import { stageShot } from './shots.js';

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : 20261216;

const canvas = document.getElementById('screen');
const status = document.getElementById('status');
const world = createWorld(seed);
const renderer = createRenderer(canvas);
const input = createInput();

function announce(s) { status.textContent = s; }

if (shot) {
  // A staged scene is painted synchronously: a headless browser taking a
  // screenshot must never catch an empty canvas before the first frame.
  stageShot(shot, world);
  renderer.draw(world.state);
  window.__shotReady = true;
  announce('shot ready');
} else {
  world.reset();
  announce('When the Mountain Calls. Move with WASD or arrows.');
  function frame() {
    requestAnimationFrame(frame);
    const action = input.takeAction();
    if (action === 'reset') { world.reset(); announce('New run.'); }
    else if (action) world.step(action);
    renderer.draw(world.state);
  }
  requestAnimationFrame(frame);
}
