// survival-config.js — tuning constants for Emberwood Survival.
// One job: every number the rest of the game balances on lives here.

export const SURVIVAL_CONFIG = {
  worldSize: 2400,
  viewWidth: 1280,
  viewHeight: 720,

  // A full day/night cycle, in seconds of play.
  dayLengthSeconds: 150,
  dayFraction: 0.55, // t < 0.55 is daylight
  duskFraction: 0.65, // 0.55..0.65 dusk, 0.65..0.95 night, 0.95..1 dawn

  playerRadius: 16,
  playerSpeed: 210,
  playerMaxHealth: 100,
  playerMaxHunger: 100,
  playerMaxWarmth: 100,

  // Hunger drains from full to empty in about four minutes.
  hungerDrainPerSecond: 0.42,
  // Starving hurts; freezing at night hurts faster.
  starveDamagePerSecond: 1.2,
  freezeDamagePerSecond: 1.6,
  // A campfire or a shelter heals while the belly is not empty.
  campfireHealPerSecond: 2.5,
  shelterHealPerSecond: 2.0,
  // Warmth falls at night unless a fire, a torch or a shelter is near.
  nightWarmthDrainPerSecond: 1.5,
  dayWarmthRegenPerSecond: 4.0,

  gatherRange: 96,
  attackRange: 78,
  treeHits: 5, // without an axe
  treeHitsWithAxe: 3,
  rockHits: 6,
  rockHitsWithAxe: 4,
  woodPerHit: 1,
  woodPerTreeBonus: 2,
  stonePerHit: 1,
  stonePerRockBonus: 2,
  berriesPerBush: 3,
  fiberPerTuft: 2,
  bushRegrowSeconds: 60,

  wolfHealth: 40,
  wolfSpeed: 150,
  wolfDamage: 8,
  wolfBiteCooldownSeconds: 1.0,
  wolfSpawnPerNight: 2, // plus one per day survived
  playerAttackDamage: 20,
  playerAttackDamageWithAxe: 35,

  berryHunger: 25,
  berryHealth: 5,
  cookedMeatHunger: 45,
  cookedMeatHealth: 15,
  rawMeatHunger: 10,
  rawMeatHealth: -5,

  campfireLightRadius: 260,
  torchLightRadius: 170,
  playerLightRadius: 90,
};

// Crafting recipes, shown in the HUD and used by survival-craft.js.
// cost is paid from the inventory; requires is a place the player must stand near.
export const SURVIVAL_RECIPES = [
  {
    id: 'campfire',
    key: '1',
    name: 'Campfire',
    cost: { wood: 5, stone: 3 },
    requires: null,
    blurb: 'Light, warmth and cooking',
  },
  {
    id: 'axe',
    key: '2',
    name: 'Stone Axe',
    cost: { wood: 3, stone: 2 },
    requires: null,
    blurb: 'Chop and fight faster',
  },
  {
    id: 'torch',
    key: '3',
    name: 'Torch',
    cost: { wood: 2, fiber: 1 },
    requires: null,
    blurb: 'Carry light into the night',
  },
  {
    id: 'shelter',
    key: '4',
    name: 'Shelter',
    cost: { wood: 8, fiber: 4 },
    requires: null,
    blurb: 'Sleep safe, heal slowly',
  },
  {
    id: 'cooked',
    key: '5',
    name: 'Cooked Meat',
    cost: { meat: 1 },
    requires: 'campfire',
    blurb: 'Roast meat at a campfire',
  },
];
