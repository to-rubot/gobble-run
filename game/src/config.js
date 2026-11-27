// Gobble Run — all tuning in one place: the run, the lanes, the farmer, the hazards.
// Change a number here and the whole game follows; world.js, render.js and shots.js
// read from CONFIG and never hard-code a gameplay value of their own.

export const CONFIG = {
  // The escape itself: run this many metres to reach the Freedom Gate and win.
  goalDistance: 900,
  lanes: [-1, 0, 1], // left, middle, right — the turkey's x is lanes[lane] * laneWidth
  laneWidth: 150,
  laneChangeSpeed: 14, // lanes per second of sideways glide

  // Speed: starts gentle, grows with distance, sprinting adds a burst for stamina.
  baseSpeed: 11, // metres per second at the start
  maxSpeedGain: 9, // extra metres per second by the final stretch
  sprintBonus: 5,
  staminaMax: 100,
  staminaDrain: 34, // per second while sprinting
  staminaRegen: 20, // per second while not sprinting

  // The turkey's body: jump and duck are the two verbs besides lane changes.
  jumpVelocity: 13.5,
  gravity: 34,
  duckTime: 0.55, // seconds a duck holds

  // Lives and the farmer: a hit costs a heart and lets the farmer close in.
  lives: 3,
  invincibleTime: 1.4, // seconds of grace after a hit
  farmerStartGap: 26, // metres behind the turkey at the start
  farmerMinGap: 4, // at this gap he grabs you: caught, whatever your hearts say
  farmerMaxGap: 34,
  farmerHitClose: 11, // metres he gains when you hit something
  farmerDrift: 1.15, // metres per second he slowly claws back
  farmerFallBack: 2.4, // metres per second he loses while you run clean

  // Hazards and pickups, spawned ahead in world.js.
  spawnEveryMin: 0.62,
  spawnEveryMax: 1.25,
  cornChance: 0.34,
  cornScore: 25,
  dodgeScore: 10,
  distanceScore: 1, // points per metre

  // Palette: a late-autumn afternoon — harvest gold, barn red, dusk sky.
  palette: {
    skyTop: '#2e4a7a',
    skyMid: '#e8873a',
    skyLow: '#f7c65c',
    sun: '#ffe9a3',
    hillFar: '#7a5a34',
    hillNear: '#5d7031',
    field: '#8a6a2f',
    fieldDark: '#755824',
    road: '#c9a86a',
    roadEdge: '#a8834c',
    barnRed: '#a33327',
    barnRoof: '#6e2a20',
    wood: '#7c4f26',
    woodDark: '#5b3a1c',
    cream: '#fff3d6',
    ink: '#2b1a0e',
    turkeyBody: '#8a5a2b',
    turkeyDark: '#5f3d1c',
    turkeyWing: '#6e4520',
    featherRed: '#c8451f',
    featherOrange: '#e8873a',
    featherGold: '#f2b33d',
    farmerCoat: '#3f6212',
    farmerHat: '#d9a441',
    ovenBody: '#3c4148',
    ovenDoor: '#22262b',
    ovenGlow: '#ff7a1a',
    knifeBlade: '#dfe6ee',
    knifeHandle: '#8a2f23',
    corn: '#f7c948',
    cornHusk: '#7fae3f',
    heart: '#e23b2e',
    gate: '#3f6212',
  },
};
