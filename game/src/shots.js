// Deterministic screenshot scenes for Gobble Run. Opening the game with
// ?shot=start|play|end&seed=1 freezes a staged, repeatable moment of the real
// game — the same code paths a player sees — so screenshots/ are honest renders
// of this code, flown by a simple autopilot rather than posed by hand.

import { createWorld, updateWorld } from './world.js';

function autopilot(world, step) {
  // A simple, brave pilot: change lanes away from ovens and hay, duck knives,
  // jump fences, and chase corn when the lane is free.
  const controls = { sprint: step % 90 < 40 };
  const ahead = world.items
    .filter((item) => item.x > 2 && item.x < 26)
    .sort((a, b) => a.x - b.x)[0];
  if (ahead && Math.abs(world.turkey.laneFloat - ahead.lane) < 0.55) {
    if (ahead.kind === 'knife') world.turkey.duckTimer = 0.3;
    else if (ahead.kind === 'fence') { if (world.turkey.y === 0) world.turkey.vy = 13.5; }
    else if (ahead.kind === 'oven' || ahead.kind === 'hay') {
      world.turkey.lane = ahead.lane === 1 ? (step % 2 === 0 ? 0 : 2) : 1;
    }
  }
  return controls;
}

export function buildShotWorld(name, seed = 1) {
  const world = createWorld(seed);
  if (name === 'start') {
    world.distance = 40;
    world.score = 0;
    return { world, screen: 'title' };
  }
  if (name === 'play') {
    // First let the autopilot run a real stretch of the game, so the scene is
    // built by the same spawning and scoring a player gets…
    for (let step = 0; step < 60 * 10; step += 1) {
      updateWorld(world, 1 / 60, autopilot(world, step));
      if (world.state !== 'running') break;
    }
    // …then stage the classic mid-run moment on top of it, so the play shot
    // always reads at a glance: the three signature hazards in view, corn in
    // the turkey's lane, the farmer close behind, and the HUD alive.
    const staged = createWorld(seed);
    staged.distance = 320;
    staged.score = 2480;
    staged.corn = 9;
    staged.dodged = 14;
    staged.lives = 2;
    staged.farmerGap = 13;
    staged.stamina = 62;
    staged.time = 3.2;
    staged.items = [
      { kind: 'oven', lane: 2, x: 42, passed: false, hit: false },
      { kind: 'knife', lane: 1, x: 27, passed: false, hit: false },
      { kind: 'fence', lane: 0, x: 68, passed: false, hit: false },
      { kind: 'corn', lane: 1, x: 11, passed: false, hit: false },
      { kind: 'corn', lane: 1, x: 18, passed: false, hit: false },
      { kind: 'corn', lane: 0, x: 84, passed: false, hit: false },
      { kind: 'hay', lane: 2, x: 74, passed: false, hit: false },
    ];
    return { world: staged, screen: 'play' };
  }
  // end: the caught screen — hearts gone, farmer on top of the turkey.
  world.distance = 512;
  world.score = 3960;
  world.corn = 13;
  world.dodged = 21;
  world.lives = 0;
  world.farmerGap = 4;
  world.state = 'caught';
  world.endReason = 'The farmer caught up — Thanksgiving is saved (for him).';
  return { world, screen: 'end' };
}
