// survival-craft.js — crafting: spend resources to build something useful.
// One job: check a recipe's cost and place, pay it, and apply the result.

import { SURVIVAL_RECIPES } from './survival-config.js';
import { nearestSurvivalCampfire } from './survival-world.js';

export function canSurvivalCraft(recipe, player, world) {
  for (const [item, count] of Object.entries(recipe.cost)) {
    if ((player.inventory[item] ?? 0) < count) return { ok: false, reason: `Need ${count} ${item}` };
  }
  if (recipe.requires === 'campfire' && !nearestSurvivalCampfire(world, player.x, player.y, 200)) {
    return { ok: false, reason: 'Need a campfire nearby' };
  }
  return { ok: true };
}

export function craftSurvival(recipeId, player, world) {
  const recipe = SURVIVAL_RECIPES.find((r) => r.id === recipeId);
  if (!recipe) return { ok: false, reason: 'No such recipe' };
  const check = canSurvivalCraft(recipe, player, world);
  if (!check.ok) return check;
  for (const [item, count] of Object.entries(recipe.cost)) {
    player.inventory[item] -= count;
  }
  if (recipe.id === 'campfire') {
    world.campfires.push({ x: player.x + player.facingX * 46, y: player.y + player.facingY * 46, flame: Math.random() });
    return { ok: true, text: 'Campfire built — warmth and light!' };
  }
  if (recipe.id === 'axe') {
    player.hasAxe = true;
    return { ok: true, text: 'Stone Axe crafted — chop and fight faster!' };
  }
  if (recipe.id === 'torch') {
    player.hasTorch = true;
    player.torchLit = true;
    return { ok: true, text: 'Torch lit — the night is less dark' };
  }
  if (recipe.id === 'shelter') {
    world.shelters.push({ x: player.x + player.facingX * 60, y: player.y + player.facingY * 60 });
    return { ok: true, text: 'Shelter built — rest here to heal' };
  }
  if (recipe.id === 'cooked') {
    player.inventory.cooked += 1;
    return { ok: true, text: 'Cooked meat ready (+45 hunger)' };
  }
  return { ok: true, text: `${recipe.name} crafted` };
}

// The recipe buttons the HUD draws, with affordability for the grey-out.
export function survivalCraftButtons(player, world) {
  return SURVIVAL_RECIPES.map((recipe) => ({
    ...recipe,
    affordable: canSurvivalCraft(recipe, player, world).ok,
  }));
}
