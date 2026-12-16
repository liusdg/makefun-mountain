// Keyboard turns only: one key, one action, one step of the world.
const KEYS = {
  ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right',
  w: 'up', s: 'down', a: 'left', d: 'right', W: 'up', S: 'down', A: 'left', D: 'right',
  1: '1', 2: '2', 3: '3', r: 'reset', R: 'reset',
};

export function createInput() {
  const queue = [];
  window.addEventListener('keydown', (event) => {
    const action = KEYS[event.key];
    if (!action) return;
    if (event.key.startsWith('Arrow') || event.key === ' ') event.preventDefault();
    queue.push(action);
  });
  return {
    takeAction() { return queue.shift() ?? null; },
  };
}
