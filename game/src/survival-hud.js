// survival-hud.js — the heads-up display and the screens around the game.
// One job: draw health, hunger, warmth, day, inventory, crafting buttons,
// toasts, and the title / pause / game-over screens.

import { SURVIVAL_CONFIG, SURVIVAL_RECIPES } from './survival-config.js';
import { survivalPhase } from './survival-daynight.js';
import { survivalCraftButtons } from './survival-craft.js';

const VIEW_W = SURVIVAL_CONFIG.viewWidth;
const VIEW_H = SURVIVAL_CONFIG.viewHeight;

function survivalBar(ctx, x, y, width, height, frac, fill, label, text) {
  ctx.fillStyle = 'rgba(10, 14, 10, 0.62)';
  ctx.fillRect(x - 4, y - 4, width + 8, height + 8);
  ctx.fillStyle = 'rgba(255,255,255,0.18)';
  ctx.fillRect(x, y, width, height);
  ctx.fillStyle = fill;
  ctx.fillRect(x, y, width * Math.max(0, Math.min(1, frac)), height);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 12px sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, x + 6, y + height / 2 + 0.5);
  ctx.textAlign = 'right';
  ctx.fillText(text, x + width - 6, y + height / 2 + 0.5);
}

export function drawSurvivalHud(ctx, game) {
  const { player, clock, stats } = game;
  const cfg = SURVIVAL_CONFIG;

  // Top-left: survival bars.
  survivalBar(ctx, 16, 16, 240, 20, player.health / cfg.playerMaxHealth, '#d84a3a', 'HEALTH', `${Math.ceil(player.health)}`);
  survivalBar(ctx, 16, 44, 240, 20, player.hunger / cfg.playerMaxHunger, '#e8963c', 'HUNGER', `${Math.ceil(player.hunger)}`);
  survivalBar(ctx, 16, 72, 240, 20, player.warmth / cfg.playerMaxWarmth, '#4a90d8', 'WARMTH', `${Math.ceil(player.warmth)}`);

  // Day, phase and the sun/moon dial.
  const phase = survivalPhase(clock);
  ctx.fillStyle = 'rgba(10, 14, 10, 0.62)';
  ctx.fillRect(16, 100, 240, 34);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 16px sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(`DAY ${clock.day} — ${phase.toUpperCase()}`, 26, 117);
  const cx = 238;
  const cy = 117;
  ctx.strokeStyle = 'rgba(255,255,255,0.7)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(cx, cy, 10, 0, Math.PI * 2);
  ctx.stroke();
  const ang = clock.t * Math.PI * 2 - Math.PI / 2;
  ctx.fillStyle = phase === 'night' || phase === 'dusk' ? '#f2e6b8' : '#ffd23f';
  ctx.beginPath();
  ctx.arc(cx + Math.cos(ang) * 10, cy + Math.sin(ang) * 10, 4, 0, Math.PI * 2);
  ctx.fill();

  // Top-right: inventory chips.
  const inv = player.inventory;
  const chips = [
    ['WOOD', inv.wood, '#b07a3a'],
    ['STONE', inv.stone, '#9aa0a8'],
    ['BERRY', inv.berry, '#e23b4e'],
    ['FIBER', inv.fiber, '#c9b458'],
    ['MEAT', inv.meat, '#c96f6f'],
    ['COOKED', inv.cooked, '#e8963c'],
  ];
  let chipX = VIEW_W - 16;
  ctx.font = 'bold 13px sans-serif';
  for (const [name, count, color] of chips) {
    const label = `${name} ${count}`;
    const w = ctx.measureText(label).width + 26;
    chipX -= w;
    ctx.fillStyle = 'rgba(10, 14, 10, 0.62)';
    ctx.fillRect(chipX, 16, w, 26);
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(chipX + 13, 29, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'left';
    ctx.fillText(label, chipX + 22, 29.5);
    chipX -= 8;
  }
  // Score under the inventory.
  ctx.fillStyle = 'rgba(10, 14, 10, 0.62)';
  ctx.fillRect(VIEW_W - 176, 50, 160, 26);
  ctx.fillStyle = '#ffe9a8';
  ctx.font = 'bold 14px sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText(`SCORE ${stats.score}`, VIEW_W - 26, 63.5);

  // Wolf warning.
  if (game.wolfWarning > 0) {
    ctx.fillStyle = 'rgba(120, 10, 10, 0.75)';
    const w = 340;
    ctx.fillRect((VIEW_W - w) / 2, 150, w, 36);
    ctx.fillStyle = '#ffd7d7';
    ctx.font = 'bold 17px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('WOLVES ARE COMING — STAY BY THE FIRE', VIEW_W / 2, 168.5);
  }

  // Toasts under the bars.
  ctx.textAlign = 'center';
  let toastY = 150;
  for (const toast of game.toasts) {
    ctx.globalAlpha = Math.max(0, Math.min(1, toast.life / 0.6));
    ctx.fillStyle = 'rgba(10, 14, 10, 0.62)';
    const w = ctx.measureText(toast.text).width + 28;
    ctx.fillRect((VIEW_W - w) / 2, toastY, w, 28);
    ctx.fillStyle = '#ffffff';
    ctx.font = '14px sans-serif';
    ctx.fillText(toast.text, VIEW_W / 2, toastY + 14.5);
    toastY += 34;
    ctx.globalAlpha = 1;
  }

  // Crafting bar along the bottom, with its help line.
  drawSurvivalCraftBar(ctx, game);
  ctx.fillStyle = 'rgba(10, 14, 10, 0.55)';
  ctx.fillRect(0, VIEW_H - 24, VIEW_W, 24);
  ctx.fillStyle = '#d8e2d0';
  ctx.font = '13px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('WASD / arrows move  ·  SPACE or CLICK gather & fight  ·  E eat berry  ·  Q eat cooked meat  ·  1–5 craft  ·  M sound  ·  P pause', VIEW_W / 2, VIEW_H - 11.5);

  // Low-health vignette.
  if (player.health < 30 && player.health > 0) {
    const pulse = 0.16 + 0.1 * Math.sin(game.time * 5);
    const grad = ctx.createRadialGradient(VIEW_W / 2, VIEW_H / 2, VIEW_H * 0.32, VIEW_W / 2, VIEW_H / 2, VIEW_H * 0.72);
    grad.addColorStop(0, 'rgba(200,30,20,0)');
    grad.addColorStop(1, `rgba(200,30,20,${pulse})`);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  }
}

// Where the five craft buttons sit; main.js uses the same rects for clicks.
export function layoutSurvivalCraftButtons() {
  const buttons = SURVIVAL_RECIPES.length;
  const w = 196;
  const h = 52;
  const gap = 10;
  const total = buttons * w + (buttons - 1) * gap;
  const x0 = (VIEW_W - total) / 2;
  const y = VIEW_H - 92;
  return { x0, y, w, h, gap };
}

export function drawSurvivalCraftBar(ctx, game) {
  const buttons = survivalCraftButtons(game.player, game.world);
  const { x0, y, w, h, gap } = layoutSurvivalCraftButtons();
  ctx.font = 'bold 13px sans-serif';
  buttons.forEach((recipe, i) => {
    const x = x0 + i * (w + gap);
    ctx.fillStyle = recipe.affordable ? 'rgba(24, 68, 32, 0.85)' : 'rgba(20, 20, 20, 0.7)';
    ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = recipe.affordable ? '#7fd08a' : 'rgba(255,255,255,0.25)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(x + 0.75, y + 0.75, w - 1.5, h - 1.5);
    ctx.fillStyle = recipe.affordable ? '#ffffff' : '#9aa0a0';
    ctx.textAlign = 'left';
    ctx.fillText(`[${recipe.key}] ${recipe.name}`, x + 10, y + 17);
    ctx.font = '12px sans-serif';
    const cost = Object.entries(recipe.cost).map(([item, n]) => `${n} ${item}`).join(' + ');
    ctx.fillText(cost, x + 10, y + 36);
    ctx.font = 'bold 13px sans-serif';
  });
  ctx.fillStyle = '#cfe3c2';
  ctx.font = '12px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('CRAFT — gather first, then build what the night demands', VIEW_W / 2, y - 8);
}

function drawSurvivalPanel(ctx, title, lines, footnote) {
  ctx.fillStyle = 'rgba(6, 10, 8, 0.72)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  const panelW = 640;
  const panelH = 110 + lines.length * 30 + (footnote ? 44 : 0);
  const px = (VIEW_W - panelW) / 2;
  const py = (VIEW_H - panelH) / 2;
  ctx.fillStyle = 'rgba(16, 26, 18, 0.94)';
  ctx.fillRect(px, py, panelW, panelH);
  ctx.strokeStyle = '#7fb069';
  ctx.lineWidth = 2;
  ctx.strokeRect(px + 1, py + 1, panelW - 2, panelH - 2);
  ctx.fillStyle = '#ffe9a8';
  ctx.font = 'bold 34px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(title, VIEW_W / 2, py + 58);
  ctx.fillStyle = '#e8f0e0';
  ctx.font = '16px sans-serif';
  lines.forEach((line, i) => {
    ctx.fillText(line, VIEW_W / 2, py + 100 + i * 30);
  });
  if (footnote) {
    ctx.fillStyle = '#9fc48a';
    ctx.font = 'bold 15px sans-serif';
    ctx.fillText(footnote, VIEW_W / 2, py + panelH - 22);
  }
}

export function drawSurvivalTitle(ctx, game) {
  drawSurvivalPanel(ctx, 'EMBERWOOD SURVIVAL', [
    'One survivor. One island. Every night, the wolves come.',
    'Gather wood, stone, berries and fiber by day.',
    'Craft a campfire, an axe, a torch and a shelter — then hold the night.',
    'Eat to stay alive. A fire keeps you warm. A shelter lets you heal.',
    game.bestDay > 1 ? `Your best run so far: survived to Day ${game.bestDay}.` : 'How many days can you survive?',
  ], 'Press ENTER or CLICK to begin');
}

export function drawSurvivalGameOver(ctx, game) {
  const s = game.stats;
  drawSurvivalPanel(ctx, 'YOU DID NOT SURVIVE', [
    `You lasted ${s.daysSurvived} ${s.daysSurvived === 1 ? 'day' : 'days'} on Emberwood.`,
    `Gathered ${s.gathered} resources  ·  crafted ${s.crafted} things  ·  drove off ${s.wolvesFelled} wolves.`,
    `Final score: ${s.score}.`,
    game.bestDay > s.daysSurvived ? `Best run: Day ${game.bestDay}.` : 'A new best run!',
  ], 'Press R or CLICK to try again');
}

export function drawSurvivalPaused(ctx) {
  drawSurvivalPanel(ctx, 'PAUSED', [
    'The island waits. The wolves wait too.',
  ], 'Press P to keep surviving');
}
