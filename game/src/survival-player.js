// survival-player.js — the survivor: movement, health, hunger, warmth.
// One job: hold the player's body and survival stats, and tick them.

import { SURVIVAL_CONFIG } from './survival-config.js';
import { isSurvivalNearShelter, nearestSurvivalCampfire } from './survival-world.js';

export function createSurvivalPlayer(worldSize) {
  return {
    x: worldSize / 2,
    y: worldSize / 2,
    radius: SURVIVAL_CONFIG.playerRadius,
    speed: SURVIVAL_CONFIG.playerSpeed,
    facingX: 0,
    facingY: 1,
    moving: false,
    health: SURVIVAL_CONFIG.playerMaxHealth,
    hunger: SURVIVAL_CONFIG.playerMaxHunger,
    warmth: SURVIVAL_CONFIG.playerMaxWarmth,
    hasAxe: false,
    hasTorch: false,
    torchLit: false,
    inventory: { wood: 0, stone: 0, berry: 0, fiber: 0, meat: 0, cooked: 0 },
    swingTimer: 0,
    hurtTimer: 0,
  };
}

// Move with a normalised direction; the world edge is water, so clamp inside.
export function moveSurvivalPlayer(player, dx, dy, dt, worldSize) {
  const len = Math.hypot(dx, dy);
  if (len < 0.001) {
    player.moving = false;
    return;
  }
  const nx = dx / len;
  const ny = dy / len;
  player.x = Math.max(70, Math.min(worldSize - 70, player.x + nx * player.speed * dt));
  player.y = Math.max(70, Math.min(worldSize - 70, player.y + ny * player.speed * dt));
  player.facingX = nx;
  player.facingY = ny;
  player.moving = true;
}

// Tick hunger, warmth and health. Returns 'starving' | 'freezing' | 'healing' | null
// for the HUD toast, so the player can see why their health is moving.
export function tickSurvivalStats(player, world, isNight, dt) {
  const cfg = SURVIVAL_CONFIG;
  player.hunger = Math.max(0, player.hunger - cfg.hungerDrainPerSecond * dt);

  const nearFire = nearestSurvivalCampfire(world, player.x, player.y, 170) !== null;
  const nearShelter = isSurvivalNearShelter(world, player.x, player.y, 130);
  if (isNight) {
    if (nearFire || nearShelter || player.torchLit) {
      player.warmth = Math.min(cfg.playerMaxWarmth, player.warmth + cfg.dayWarmthRegenPerSecond * dt);
    } else {
      player.warmth = Math.max(0, player.warmth - cfg.nightWarmthDrainPerSecond * dt);
    }
  } else {
    player.warmth = Math.min(cfg.playerMaxWarmth, player.warmth + cfg.dayWarmthRegenPerSecond * dt);
  }

  let note = null;
  if (player.hunger <= 0) {
    player.health = Math.max(0, player.health - cfg.starveDamagePerSecond * dt);
    note = 'starving';
  }
  if (player.warmth <= 0) {
    player.health = Math.max(0, player.health - cfg.freezeDamagePerSecond * dt);
    note = 'freezing';
  }
  if (player.health < cfg.playerMaxHealth && player.hunger > 30 && (nearFire || nearShelter)) {
    const heal = (nearFire ? cfg.campfireHealPerSecond : 0) + (nearShelter ? cfg.shelterHealPerSecond : 0);
    player.health = Math.min(cfg.playerMaxHealth, player.health + heal * dt);
    note = 'healing';
  }
  if (player.swingTimer > 0) player.swingTimer -= dt;
  if (player.hurtTimer > 0) player.hurtTimer -= dt;
  return note;
}

export function eatSurvivalBerry(player) {
  if (player.inventory.berry <= 0) return false;
  player.inventory.berry--;
  player.hunger = Math.min(SURVIVAL_CONFIG.playerMaxHunger, player.hunger + SURVIVAL_CONFIG.berryHunger);
  player.health = Math.min(SURVIVAL_CONFIG.playerMaxHealth, player.health + SURVIVAL_CONFIG.berryHealth);
  return true;
}

export function eatSurvivalCookedMeat(player) {
  if (player.inventory.cooked <= 0) return false;
  player.inventory.cooked--;
  player.hunger = Math.min(SURVIVAL_CONFIG.playerMaxHunger, player.hunger + SURVIVAL_CONFIG.cookedMeatHunger);
  player.health = Math.min(SURVIVAL_CONFIG.playerMaxHealth, player.health + SURVIVAL_CONFIG.cookedMeatHealth);
  return true;
}

export function hurtSurvivalPlayer(player, damage) {
  if (player.hurtTimer > 0) return false;
  player.health = Math.max(0, player.health - damage);
  player.hurtTimer = 0.6;
  return true;
}
