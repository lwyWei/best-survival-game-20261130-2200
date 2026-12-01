// survival-gather.js — gathering and fighting with the action key or click.
// One job: turn one swing of the player's arm into wood, stone, food or a
// wounded wolf, and report what happened for the HUD toast.

import { SURVIVAL_CONFIG } from './survival-config.js';
import { nearestSurvivalNode } from './survival-world.js';

export function gatherSurvivalAt(player, world, wolves) {
  const cfg = SURVIVAL_CONFIG;
  // A wolf in reach is a fight, not a harvest.
  let bestWolf = null;
  let bestWolfD = cfg.attackRange * cfg.attackRange;
  for (const wolf of wolves) {
    if (wolf.hp <= 0) continue;
    const dx = wolf.x - player.x;
    const dy = wolf.y - player.y;
    const d = dx * dx + dy * dy;
    if (d < bestWolfD) {
      bestWolfD = d;
      bestWolf = wolf;
    }
  }
  if (bestWolf) {
    const damage = player.hasAxe ? cfg.playerAttackDamageWithAxe : cfg.playerAttackDamage;
    bestWolf.hp -= damage;
    bestWolf.flashTimer = 0.15;
    player.swingTimer = 0.25;
    if (bestWolf.hp <= 0) {
      player.inventory.meat += 1;
      return { kind: 'wolf', text: 'Wolf driven off! +1 meat', meat: true };
    }
    return { kind: 'wolf', text: `You hit the wolf (${bestWolf.hp} hp left)` };
  }

  const node = nearestSurvivalNode(world, player.x, player.y, cfg.gatherRange);
  if (!node) return { kind: 'none', text: 'Nothing in reach — walk closer' };

  player.swingTimer = 0.25;
  if (node.kind === 'tree') {
    const hits = player.hasAxe ? cfg.treeHitsWithAxe : cfg.treeHits;
    node.maxHp = hits;
    node.hp -= 1;
    player.inventory.wood += cfg.woodPerHit;
    if (node.hp <= 0) {
      player.inventory.wood += cfg.woodPerTreeBonus;
      return { kind: 'tree', text: `Tree felled! +${cfg.woodPerHit + cfg.woodPerTreeBonus} wood` };
    }
    return { kind: 'tree', text: `Chopped wood +${cfg.woodPerHit} (${node.hp}/${hits} left)` };
  }
  if (node.kind === 'rock') {
    const hits = player.hasAxe ? cfg.rockHitsWithAxe : cfg.rockHits;
    node.maxHp = hits;
    node.hp -= 1;
    player.inventory.stone += cfg.stonePerHit;
    if (node.hp <= 0) {
      player.inventory.stone += cfg.stonePerRockBonus;
      return { kind: 'rock', text: `Rock broke! +${cfg.stonePerHit + cfg.stonePerRockBonus} stone` };
    }
    return { kind: 'rock', text: `Mined stone +${cfg.stonePerHit} (${node.hp}/${hits} left)` };
  }
  if (node.kind === 'bush') {
    const got = node.berries;
    node.berries = 0;
    node.regrowIn = cfg.bushRegrowSeconds;
    player.inventory.berry += got;
    return { kind: 'bush', text: `Picked ${got} berries` };
  }
  if (node.kind === 'tuft') {
    node.fiber = 0;
    player.inventory.fiber += cfg.fiberPerTuft;
    return { kind: 'tuft', text: `Gathered ${cfg.fiberPerTuft} fiber` };
  }
  if (node.kind === 'mushroom') {
    node.taken = true;
    player.inventory.berry += 1;
    return { kind: 'mushroom', text: 'Found a mushroom (+1 food)' };
  }
  return { kind: 'none', text: 'Nothing in reach' };
}

// Bushes regrow their berries over time.
export function tickSurvivalRegrow(world, dt) {
  for (const bush of world.bushes) {
    if (bush.berries <= 0 && bush.regrowIn > 0) {
      bush.regrowIn -= dt;
      if (bush.regrowIn <= 0) bush.berries = SURVIVAL_CONFIG.berriesPerBush;
    }
  }
}
