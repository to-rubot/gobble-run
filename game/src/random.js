// A tiny seeded random source (mulberry32). The run is built from a seed so the
// screenshot scenes in shots.js are perfectly repeatable, and so a player who
// shares a seed shares the exact same cornfield.

export function makeRandom(seed) {
  let state = (seed >>> 0) || 1;
  return function nextRandom() {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function randomRange(nextRandom, min, max) {
  return min + nextRandom() * (max - min);
}

export function randomLane(nextRandom) {
  return Math.floor(nextRandom() * 3); // 0, 1 or 2 into CONFIG.lanes
}

export function pickWeighted(nextRandom, entries) {
  let total = 0;
  for (const entry of entries) total += entry.weight;
  let roll = nextRandom() * total;
  for (const entry of entries) {
    roll -= entry.weight;
    if (roll <= 0) return entry.value;
  }
  return entries[entries.length - 1].value;
}
