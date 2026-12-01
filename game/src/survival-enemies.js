// survival-enemies.js — the night's threat: wolves.
// One job: spawn wolves after dark, chase the survivor, bite, and die.

import { SURVIVAL_CONFIG } from './survival-config.js';
import { hurtSurvivalPlayer } from './survival-player.js';

export function createSurvivalWolf(x, y) {
  return {
    x,
    y,
    hp: SURVIVAL_CONFIG.wolfHealth,
    maxHp: SURVIVAL_CONFIG.wolfHealth,
    speed: SURVIVAL_CONFIG.wolfSpeed,
    biteTimer: 0,
    flashTimer: 0,
    howlTimer: 0,
    wanderX: 0,
    wanderY: 0,
  };
}

// How many wolves tonight: two, plus one for every day already survived.
export function survivalWolvesForNight(day) {
  return SURVIVAL_CONFIG.wolfSpawnPerNight + Math.max(0, day - 1);
}

export function spawnSurvivalWolves(wolves, world, day, random) {
  const want = survivalWolvesForNight(day);
  const alive = wolves.filter((w) => w.hp > 0).length;
  for (let i = alive; i < want; i++) {
    const angle = random() * Math.PI * 2;
    const dist = world.size * 0.42;
    const cx = world.size / 2 + Math.cos(angle) * dist;
    const cy = world.size / 2 + Math.sin(angle) * dist;
    const wolf = createSurvivalWolf(
      Math.max(80, Math.min(world.size - 80, cx)),
      Math.max(80, Math.min(world.size - 80, cy)),
    );
    wolf.howlTimer = 0.5 + random();
    wolves.push(wolf);
  }
}

// Chase the player; bite in range; wander off at dawn (handled by caller
// clearing the pack when day breaks). Returns true when a bite landed.
export function tickSurvivalWolves(wolves, player, dt) {
  let bit = false;
  for (const wolf of wolves) {
    if (wolf.hp <= 0) continue;
    if (wolf.flashTimer > 0) wolf.flashTimer -= dt;
    if (wolf.biteTimer > 0) wolf.biteTimer -= dt;
    if (wolf.howlTimer > 0) wolf.howlTimer -= dt;
    const dx = player.x - wolf.x;
    const dy = player.y - wolf.y;
    const dist = Math.hypot(dx, dy) || 1;
    wolf.x += (dx / dist) * wolf.speed * dt;
    wolf.y += (dy / dist) * wolf.speed * dt;
    if (dist < player.radius + 20 && wolf.biteTimer <= 0) {
      wolf.biteTimer = SURVIVAL_CONFIG.wolfBiteCooldownSeconds;
      if (hurtSurvivalPlayer(player, SURVIVAL_CONFIG.wolfDamage)) bit = true;
    }
  }
  return bit;
}

export function survivalWolvesAlive(wolves) {
  return wolves.filter((w) => w.hp > 0).length;
}
