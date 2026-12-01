// survival-world.js — the island itself: generation and resource nodes.
// One job: build a seeded world of trees, rocks, berry bushes and fibre
// tufts, and answer "what is near this point?".

import { SURVIVAL_CONFIG } from './survival-config.js';
import { makeSurvivalRandom, survivalRange } from './survival-random.js';

export function createSurvivalWorld(seed) {
  const random = makeSurvivalRandom(seed);
  const size = SURVIVAL_CONFIG.worldSize;
  const margin = 140;
  const world = {
    seed,
    size,
    trees: [],
    rocks: [],
    bushes: [],
    tufts: [],
    mushrooms: [],
    campfires: [],
    shelters: [],
    // Pre-scattered grass blades and flowers, purely decorative.
    grass: [],
    flowers: [],
  };

  const scatter = (count, minGap, place) => {
    let tries = 0;
    let placed = 0;
    while (placed < count && tries < count * 30) {
      tries++;
      const x = survivalRange(random, margin, size - margin);
      const y = survivalRange(random, margin, size - margin);
      let ok = true;
      for (const other of [...world.trees, ...world.rocks, ...world.bushes]) {
        const dx = other.x - x;
        const dy = other.y - y;
        if (dx * dx + dy * dy < minGap * minGap) {
          ok = false;
          break;
        }
      }
      if (ok) {
        place(x, y);
        placed++;
      }
    }
  };

  scatter(120, 70, (x, y) => {
    world.trees.push({ kind: 'tree', x, y, hp: SURVIVAL_CONFIG.treeHits, maxHp: SURVIVAL_CONFIG.treeHits, size: survivalRange(random, 0.85, 1.3) });
  });
  scatter(55, 80, (x, y) => {
    world.rocks.push({ kind: 'rock', x, y, hp: SURVIVAL_CONFIG.rockHits, maxHp: SURVIVAL_CONFIG.rockHits, size: survivalRange(random, 0.8, 1.4) });
  });
  scatter(36, 90, (x, y) => {
    world.bushes.push({ kind: 'bush', x, y, berries: SURVIVAL_CONFIG.berriesPerBush, regrowIn: 0 });
  });
  scatter(40, 70, (x, y) => {
    world.tufts.push({ kind: 'tuft', x, y, fiber: 1 });
  });
  scatter(18, 120, (x, y) => {
    world.mushrooms.push({ kind: 'mushroom', x, y, taken: false });
  });
  for (let i = 0; i < 900; i++) {
    world.grass.push({
      x: survivalRange(random, 60, size - 60),
      y: survivalRange(random, 60, size - 60),
      lean: survivalRange(random, -0.4, 0.4),
      tall: survivalRange(random, 5, 11),
    });
  }
  for (let i = 0; i < 70; i++) {
    world.flowers.push({
      x: survivalRange(random, 80, size - 80),
      y: survivalRange(random, 80, size - 80),
      color: ['#e86a92', '#f2c14e', '#c9a7eb', '#ffffff'][Math.floor(random() * 4)],
    });
  }
  return world;
}

// The nearest gatherable node within range of (x, y), or null.
export function nearestSurvivalNode(world, x, y, range) {
  let best = null;
  let bestD = range * range;
  const consider = (node) => {
    if (node.hp !== undefined && node.hp <= 0) return;
    if (node.berries !== undefined && node.berries <= 0) return;
    if (node.taken) return;
    if (node.fiber !== undefined && node.fiber <= 0) return;
    const dx = node.x - x;
    const dy = node.y - y;
    const d = dx * dx + dy * dy;
    if (d < bestD) {
      bestD = d;
      best = node;
    }
  };
  for (const t of world.trees) consider(t);
  for (const r of world.rocks) consider(r);
  for (const b of world.bushes) consider(b);
  for (const t of world.tufts) consider(t);
  for (const m of world.mushrooms) consider(m);
  return best;
}

// A campfire within range of (x, y), or null.
export function nearestSurvivalCampfire(world, x, y, range) {
  let best = null;
  let bestD = range * range;
  for (const fire of world.campfires) {
    const dx = fire.x - x;
    const dy = fire.y - y;
    const d = dx * dx + dy * dy;
    if (d < bestD) {
      bestD = d;
      best = fire;
    }
  }
  return best;
}

export function isSurvivalNearShelter(world, x, y, range) {
  for (const s of world.shelters) {
    const dx = s.x - x;
    const dy = s.y - y;
    if (dx * dx + dy * dy < range * range) return true;
  }
  return false;
}
