// Gobble Run — screen flow and the fixed-step game loop.
// Screens: title -> play -> end (escaped or caught) -> title again on restart.
// The simulation in world.js runs at a fixed 120 Hz step so the run plays the
// same on every machine; render.js only draws.

import { CONFIG } from './config.js';
import { bindInput, clearFramePresses, consumePress, input } from './input.js';
import { isMuted, setMuted, sfx } from './audio.js';
import { createWorld, tryDuck, tryJump, tryMove, updateWorld } from './world.js';
import { VIEW, drawEnd, drawPaused, drawTitle, drawWorld } from './render.js';
import { buildShotWorld } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');

function fitCanvas() {
  const scale = Math.min(window.innerWidth / VIEW.width, window.innerHeight / VIEW.height);
  canvas.width = VIEW.width;
  canvas.height = VIEW.height;
  canvas.style.width = `${VIEW.width * scale}px`;
  canvas.style.height = `${VIEW.height * scale}px`;
  canvas.style.left = `${(window.innerWidth - VIEW.width * scale) / 2}px`;
  canvas.style.top = `${(window.innerHeight - VIEW.height * scale) / 2}px`;
  canvas.style.position = 'fixed';
}
window.addEventListener('resize', fitCanvas);
fitCanvas();
bindInput(canvas);

// Screenshot mode: ?shot=start|play|end&seed=1 renders one staged frame.
const params = new URLSearchParams(window.location.search);
const shotName = params.get('shot');
if (shotName) {
  const seed = Number(params.get('seed') || 1) || 1;
  const { world, screen } = buildShotWorld(shotName, seed);
  if (screen === 'title') drawTitle(ctx, world);
  else if (screen === 'end') drawEnd(ctx, world);
  else drawWorld(ctx, world);
  status.textContent = `Gobble Run screenshot: ${screen}`;
} else {
  playGame();
}

function playGame() {
  let screen = 'title';
  let world = createWorld((Date.now() % 100000) + 1);
  let paused = false;
  let accumulator = 0;
  let lastTime = performance.now();
  const STEP = 1 / 120;

  function startRun() {
    world = createWorld((Date.now() % 100000) + 1);
    screen = 'play';
    paused = false;
    sfx.gobble();
    status.textContent = 'The turkey is running! Dodge the oven and the knife, reach the Freedom Gate.';
  }

  function handleEvents() {
    for (const event of world.events.splice(0)) {
      if (event === 'corn') sfx.corn();
      else if (event === 'hit') sfx.hit();
      else if (event === 'clang') sfx.clang();
      else if (event === 'dodge') sfx.dodge();
      else if (event === 'jump') sfx.jump();
      else if (event === 'escaped') { sfx.escaped(); saveBest(); }
      else if (event === 'caught') { sfx.caught(); saveBest(); }
    }
  }

  function saveBest() {
    const best = Number(localStorage.getItem('gobble-run-best') || 0);
    if (Math.floor(world.score) > best) localStorage.setItem('gobble-run-best', String(Math.floor(world.score)));
  }

  function frame(now) {
    requestAnimationFrame(frame);
    let dt = (now - lastTime) / 1000;
    lastTime = now;
    if (dt > 0.25) dt = 0.25;

    if (input.pause) {
      input.pause = false;
      if (screen === 'play') paused = !paused;
    }
    if (input.mute) {
      input.mute = false;
      setMuted(!isMuted());
    }
    if (input.restart) {
      input.restart = false;
      if (screen === 'end' || screen === 'play') startRun();
    }

    if (screen === 'title') {
      world.time += dt;
      if (input.anyKey) { input.anyKey = false; startRun(); }
      drawTitle(ctx, world);
    } else if (screen === 'play') {
      if (!paused) {
        if (consumePress('ArrowLeft') || consumePress('KeyA')) tryMove(world, -1);
        if (consumePress('ArrowRight') || consumePress('KeyD')) tryMove(world, 1);
        if (input.left && !input.right) tryMove(world, -1);
        if (input.right && !input.left) tryMove(world, 1);
        if (consumePress('ArrowUp') || consumePress('KeyW') || consumePress('Space')) tryJump(world);
        if (consumePress('ArrowDown') || consumePress('KeyS')) tryDuck(world);

        accumulator += dt;
        while (accumulator >= STEP) {
          updateWorld(world, STEP, { sprint: input.sprint });
          accumulator -= STEP;
          if (world.state !== 'running') break;
        }
        handleEvents();
        if (world.state !== 'running') {
          screen = 'end';
          status.textContent = world.state === 'escaped'
            ? `Escaped! Score ${Math.floor(world.score)}.`
            : `Caught! Score ${Math.floor(world.score)}.`;
        }
        drawWorld(ctx, world);
      } else {
        drawPaused(ctx, world);
      }
    } else if (screen === 'end') {
      if (input.anyKey) { input.anyKey = false; startRun(); }
      drawEnd(ctx, world);
    }
    clearFramePresses();
    void CONFIG;
  }
  requestAnimationFrame(frame);
}
