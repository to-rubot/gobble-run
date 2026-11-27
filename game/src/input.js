// Keyboard, mouse and touch input for Gobble Run.
// One `input` object holds the live state; main.js polls it each frame and turns
// edges (a fresh press) into lane changes, jumps and ducks in world.js.

export const input = {
  left: false,
  right: false,
  jump: false,
  duck: false,
  sprint: false,
  anyKey: false, // set on any fresh press; title and end screens watch this
  pause: false,
  mute: false,
  restart: false,
};

const pressedThisFrame = new Set();

export function consumePress(code) {
  if (!pressedThisFrame.has(code)) return false;
  pressedThisFrame.delete(code);
  return true;
}

export function clearFramePresses() {
  pressedThisFrame.clear();
}

function notePress(code) {
  if (!pressedThisFrame.has(code)) input.anyKey = true;
  pressedThisFrame.add(code);
  if (code === 'KeyP' || code === 'Escape') input.pause = true;
  if (code === 'KeyM') input.mute = true;
  if (code === 'KeyR') input.restart = true;
}

const KEYMAP = {
  ArrowLeft: 'left', KeyA: 'left',
  ArrowRight: 'right', KeyD: 'right',
  ArrowUp: 'jump', KeyW: 'jump', Space: 'jump',
  ArrowDown: 'duck', KeyS: 'duck',
  ShiftLeft: 'sprint', ShiftRight: 'sprint',
};

export function bindInput(canvas) {
  window.addEventListener('keydown', (event) => {
    const action = KEYMAP[event.code];
    if (action) {
      input[action] = true;
      if (!event.repeat) notePress(event.code);
      event.preventDefault();
    } else if (!event.repeat) {
      notePress(event.code);
    }
  });
  window.addEventListener('keyup', (event) => {
    const action = KEYMAP[event.code];
    if (action) input[action] = false;
  });

  // Mouse: left third / middle / right third steers, a click jumps, and holding
  // the button sprints — so the whole game is playable with one hand on a mouse.
  let mouseDownAt = 0;
  canvas.addEventListener('pointerdown', (event) => {
    input.anyKey = true;
    mouseDownAt = performance.now();
    const third = canvas.clientWidth / 3;
    if (event.clientX < third) input.left = true;
    else if (event.clientX > third * 2) input.right = true;
    else input.jump = true;
    input.sprint = true;
  });
  window.addEventListener('pointerup', () => {
    input.left = false;
    input.right = false;
    input.jump = false;
    input.sprint = false;
    mouseDownAt = 0;
  });
  void mouseDownAt;
}
