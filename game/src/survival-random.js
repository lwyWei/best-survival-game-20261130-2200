// survival-random.js — a small seeded random number generator.
// One job: deterministic randomness, so a seed rebuilds the same island
// and the same screenshot every time.

export function makeSurvivalRandom(seed) {
  let a = seed >>> 0;
  if (a === 0) a = 0x9e3779b9;
  // mulberry32
  return function survivalRandom() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function survivalPick(random, array) {
  return array[Math.floor(random() * array.length)];
}

export function survivalRange(random, min, max) {
  return min + random() * (max - min);
}

export function survivalInt(random, min, max) {
  return min + Math.floor(random() * (max - min + 1));
}
