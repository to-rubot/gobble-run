// The simulation for Gobble Run: a turkey, three lanes, and everything trying
// to turn it into dinner. The world is a side-on runner — distance scrolls the
// farm past, hazards arrive from the right, and the farmer closes in from the
// left whenever the turkey stumbles.
//
// Hazard verbs, so each one teaches a different move:
//   oven  — tall and hot: you cannot jump it, change lanes
//   knife — a carving knife cartwheeling at head height: duck under it
//   fence — a low farm fence: jump it
//   hay   — a round hay bale rolling in your lane: change lanes or jump late
// Corn is the opposite: run through it for points and a breath of stamina.

import { CONFIG } from './config.js';
import { makeRandom, randomLane, randomRange, pickWeighted } from './random.js';

export const HAZARDS = [
  { value: 'oven', weight: 3 },
  { value: 'knife', weight: 3 },
  { value: 'fence', weight: 3 },
  { value: 'hay', weight: 2 },
];

export function createWorld(seed = 1) {
  return {
    seed,
    random: makeRandom(seed * 7919 + 13),
    time: 0,
    distance: 0,
    score: 0,
    corn: 0,
    dodged: 0,
    lives: CONFIG.lives,
    state: 'running', // running | escaped | caught
    endReason: '',

    turkey: {
      lane: 1, // index into CONFIG.lanes
      laneFloat: 1, // glides toward lane for smooth sideways movement
      y: 0, // height above the ground while jumping
      vy: 0,
      duckTimer: 0,
      invincibleTimer: 0,
      runPhase: 0, // leg animation clock
    },

    stamina: CONFIG.staminaMax,
    sprinting: false,
    speed: CONFIG.baseSpeed,
    farmerGap: CONFIG.farmerStartGap,
    farmerBob: 0,

    items: [], // { kind, lane, x, passed, hit } — x is metres ahead of the turkey
    spawnTimer: 0.8,
    nextSpawnIn: 1.1,
    shake: 0,
    flashTimer: 0,
    message: '',
    messageTimer: 0,
    events: [], // names main.js turns into sound: corn, hit, clang, dodge, jump…
  };
}

export function turkeyX(world) {
  return CONFIG.lanes[Math.round(world.turkey.laneFloat)] * 0 + (world.turkey.laneFloat - 1) * CONFIG.laneWidth;
}

export function isDucking(world) {
  return world.turkey.duckTimer > 0;
}

export function isAirborne(world) {
  return world.turkey.y > 0.05;
}

function spawnItem(world) {
  const lane = randomLane(world.random);
  if (world.random() < CONFIG.cornChance) {
    // Corn often comes in a little trail of three down one lane.
    const count = world.random() < 0.55 ? 3 : 1;
    for (let i = 0; i < count; i += 1) {
      world.items.push({ kind: 'corn', lane, x: 95 + i * 7, passed: false, hit: false });
    }
    return;
  }
  const kind = pickWeighted(world.random, HAZARDS);
  world.items.push({ kind, lane, x: 95, passed: false, hit: false });
}

function hurtTurkey(world, item) {
  item.hit = true;
  world.lives -= 1;
  world.farmerGap = Math.max(CONFIG.farmerMinGap - 2, world.farmerGap - CONFIG.farmerHitClose);
  world.turkey.invincibleTimer = CONFIG.invincibleTime;
  world.shake = 0.45;
  world.flashTimer = 0.25;
  world.events.push(item.kind === 'knife' ? 'clang' : 'hit');
  showMessage(world, item.kind === 'oven' ? 'OW! HOT OVEN!' : item.kind === 'knife' ? 'CLANG! TOO CLOSE!' : 'THUD!');
  if (world.lives <= 0) endRun(world, 'caught', 'No hearts left — the farmer got his dinner.');
}

function showMessage(world, text) {
  world.message = text;
  world.messageTimer = 1.1;
}

function endRun(world, state, reason) {
  if (world.state !== 'running') return;
  world.state = state;
  world.endReason = reason;
  world.events.push(state);
}

export function tryMove(world, direction) {
  const next = world.turkey.lane + direction;
  if (next < 0 || next > 2) return;
  world.turkey.lane = next;
}

export function tryJump(world) {
  if (isAirborne(world) || isDucking(world)) return;
  world.turkey.vy = CONFIG.jumpVelocity;
  world.events.push('jump');
}

export function tryDuck(world) {
  if (isAirborne(world)) {
    world.turkey.vy = Math.min(world.turkey.vy, -16); // slam down, then duck
    world.turkey.y = Math.max(0, world.turkey.y);
  }
  world.turkey.duckTimer = CONFIG.duckTime;
}

export function updateWorld(world, dt, controls) {
  if (world.state !== 'running') return world;
  const turkey = world.turkey;
  world.time += dt;

  // --- the turkey's own movement -------------------------------------------
  turkey.laneFloat += Math.sign(turkey.lane - turkey.laneFloat) * Math.min(
    Math.abs(turkey.lane - turkey.laneFloat),
    CONFIG.laneChangeSpeed * dt,
  );
  if (turkey.vy !== 0 || turkey.y > 0) {
    turkey.y += turkey.vy * dt;
    turkey.vy -= CONFIG.gravity * dt;
    if (turkey.y <= 0) { turkey.y = 0; turkey.vy = 0; }
  }
  if (turkey.duckTimer > 0) turkey.duckTimer -= dt;
  if (turkey.invincibleTimer > 0) turkey.invincibleTimer -= dt;
  turkey.runPhase += dt * (6 + world.speed * 0.55);

  // --- speed, sprint and stamina -------------------------------------------
  const progress = Math.min(1, world.distance / CONFIG.goalDistance);
  world.sprinting = Boolean(controls.sprint) && world.stamina > 1 && !isDucking(world);
  if (world.sprinting) world.stamina = Math.max(0, world.stamina - CONFIG.staminaDrain * dt);
  else world.stamina = Math.min(CONFIG.staminaMax, world.stamina + CONFIG.staminaRegen * dt);
  world.speed = CONFIG.baseSpeed + CONFIG.maxSpeedGain * progress + (world.sprinting ? CONFIG.sprintBonus : 0);

  world.distance += world.speed * dt;
  world.score += CONFIG.distanceScore * world.speed * dt;

  // --- the farmer: clean running pushes him back, mistakes feed him --------
  world.farmerGap += (CONFIG.farmerFallBack - CONFIG.farmerDrift) * dt * (world.sprinting ? 1.5 : 1);
  world.farmerGap = Math.min(CONFIG.farmerMaxGap, world.farmerGap);
  world.farmerBob += dt * 7;
  if (world.farmerGap <= CONFIG.farmerMinGap) {
    endRun(world, 'caught', 'The farmer caught up — Thanksgiving is saved (for him).');
    return world;
  }

  // --- spawning --------------------------------------------------------------
  world.spawnTimer -= dt;
  if (world.spawnTimer <= 0) {
    spawnItem(world);
    // The field gets busier the further you get.
    const busy = 1 - progress * 0.38;
    world.nextSpawnIn = randomRange(world.random, CONFIG.spawnEveryMin, CONFIG.spawnEveryMax) * busy;
    world.spawnTimer = world.nextSpawnIn;
  }

  // --- items: approach, collide, pass ---------------------------------------
  const reach = 2.2; // metres at which an item is "at" the turkey
  for (const item of world.items) {
    item.x -= world.speed * dt;
    if (item.hit || item.passed) continue;
    if (item.x > reach || item.x < -reach) continue;
    const sameLane = Math.abs(turkey.laneFloat - item.lane) < 0.55;
    if (!sameLane) continue;

    if (item.kind === 'corn') {
      item.passed = true;
      item.hit = true; // collected: render skips hit items
      world.corn += 1;
      world.score += CONFIG.cornScore;
      world.stamina = Math.min(CONFIG.staminaMax, world.stamina + 7);
      world.events.push('corn');
      continue;
    }

    const avoided =
      (item.kind === 'fence' && turkey.y > 1.1) ||
      (item.kind === 'hay' && turkey.y > 1.5) ||
      (item.kind === 'knife' && isDucking(world)) ||
      (item.kind === 'oven' && false); // an oven is never jumped or ducked
    if (!avoided && turkey.invincibleTimer <= 0) hurtTurkey(world, item);
    else if (!avoided) item.hit = true; // ghost through during grace, no double hit
  }
  for (const item of world.items) {
    if (!item.passed && item.x < -6) {
      item.passed = true;
      if (item.kind !== 'corn' && !item.hit) {
        world.dodged += 1;
        world.score += CONFIG.dodgeScore;
        world.events.push('dodge');
      }
    }
  }
  world.items = world.items.filter((item) => item.x > -10);

  if (world.shake > 0) world.shake -= dt;
  if (world.flashTimer > 0) world.flashTimer -= dt;
  if (world.messageTimer > 0) world.messageTimer -= dt;

  // --- the gate ----------------------------------------------------------------
  if (world.distance >= CONFIG.goalDistance) {
    world.score += 250 + world.lives * 100 + Math.round(world.stamina);
    endRun(world, 'escaped', 'Through the Freedom Gate — no dinner table this year!');
  }
  return world;
}
