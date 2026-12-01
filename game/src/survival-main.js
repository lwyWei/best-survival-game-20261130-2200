// survival-main.js — the game itself: loop, screens and wiring.
// One job: own the game state, step it every frame, and hand each frame to
// the renderer and the HUD. Shot modes (?shot=title|day|night|over) set up
// a fixed scene so screenshots are repeatable.

import { SURVIVAL_CONFIG, SURVIVAL_RECIPES } from './survival-config.js';
import { makeSurvivalRandom } from './survival-random.js';
import { createSurvivalWorld } from './survival-world.js';
import { createSurvivalPlayer, moveSurvivalPlayer, tickSurvivalStats, eatSurvivalBerry, eatSurvivalCookedMeat } from './survival-player.js';
import { gatherSurvivalAt, tickSurvivalRegrow } from './survival-gather.js';
import { craftSurvival } from './survival-craft.js';
import { spawnSurvivalWolves, tickSurvivalWolves, survivalWolvesAlive } from './survival-enemies.js';
import { createSurvivalClock, tickSurvivalClock, isSurvivalNight, survivalPhase } from './survival-daynight.js';
import { createSurvivalCamera, updateSurvivalCamera, renderSurvivalWorld } from './survival-render.js';
import { drawSurvivalHud, drawSurvivalTitle, drawSurvivalGameOver, drawSurvivalPaused, layoutSurvivalCraftButtons } from './survival-hud.js';
import { createSurvivalInput, bindSurvivalInput, survivalMoveVector, survivalConsumeKey } from './survival-input.js';
import { createSurvivalSound, unlockSurvivalSound, survivalSounds } from './survival-sound.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const params = new URLSearchParams(window.location.search);
const shotMode = params.get('shot');
const seed = Number(params.get('seed') || 7);

const game = {
  screen: 'title', // title | playing | over
  paused: false,
  world: createSurvivalWorld(seed),
  player: createSurvivalPlayer(SURVIVAL_CONFIG.worldSize),
  clock: createSurvivalClock(),
  wolves: [],
  random: makeSurvivalRandom(seed * 31 + 5),
  stats: { gathered: 0, crafted: 0, wolvesFelled: 0, daysSurvived: 1, score: 0 },
  toasts: [],
  wolfWarning: 0,
  time: 0,
  bestDay: Number(window.localStorage.getItem('emberwood-best-day') || 1),
  sound: createSurvivalSound(),
  input: createSurvivalInput(),
  camera: createSurvivalCamera(),
};

function survivalToast(text) {
  game.toasts.push({ text, life: 3.2 });
  if (game.toasts.length > 3) game.toasts.shift();
}

function survivalScore() {
  const s = game.stats;
  return s.daysSurvived * 100 + s.gathered * 2 + s.crafted * 10 + s.wolvesFelled * 25;
}

function survivalStart() {
  game.world = createSurvivalWorld(seed);
  game.player = createSurvivalPlayer(SURVIVAL_CONFIG.worldSize);
  game.clock = createSurvivalClock();
  game.wolves = [];
  game.stats = { gathered: 0, crafted: 0, wolvesFelled: 0, daysSurvived: 1, score: 0 };
  game.toasts = [];
  game.wolfWarning = 0;
  game.screen = 'playing';
  game.paused = false;
  survivalToast('Day 1 — gather wood, stone and berries before dark');
}

function survivalGameOver() {
  game.screen = 'over';
  game.stats.daysSurvived = game.clock.day;
  game.stats.score = survivalScore();
  if (game.clock.day > game.bestDay) {
    game.bestDay = game.clock.day;
    window.localStorage.setItem('emberwood-best-day', String(game.bestDay));
  }
  survivalSounds.gameOver(game.sound);
}

function survivalGatherAction() {
  const before = game.wolves.filter((w) => w.hp > 0).length;
  const result = gatherSurvivalAt(game.player, game.world, game.wolves);
  if (result.kind === 'tree' || result.kind === 'rock' || result.kind === 'bush' || result.kind === 'tuft' || result.kind === 'mushroom') {
    game.stats.gathered += 1;
    survivalSounds.chop(game.sound);
  } else if (result.kind === 'wolf') {
    survivalSounds.hurt(game.sound);
    const after = game.wolves.filter((w) => w.hp > 0).length;
    if (after < before) game.stats.wolvesFelled += 1;
  }
  survivalToast(result.text);
}

function survivalCraftAction(recipeId) {
  const recipe = SURVIVAL_RECIPES.find((r) => r.id === recipeId);
  const result = craftSurvival(recipeId, game.player, game.world);
  if (result.ok) {
    game.stats.crafted += 1;
    survivalSounds.craft(game.sound);
  }
  survivalToast(result.ok ? result.text : (result.reason || 'Cannot craft that'));
}

function survivalWorldPoint(screenX, screenY) {
  return { x: screenX + game.camera.x, y: screenY + game.camera.y };
}

function survivalHandleClick(click) {
  unlockSurvivalSound(game.sound);
  if (game.screen === 'title') {
    survivalStart();
    return;
  }
  if (game.screen === 'over') {
    survivalStart();
    return;
  }
  if (game.paused) return;
  // Crafting buttons first.
  const layout = layoutSurvivalCraftButtons();
  if (click.y >= layout.y && click.y <= layout.y + layout.h) {
    for (let i = 0; i < SURVIVAL_RECIPES.length; i++) {
      const x = layout.x0 + i * (layout.w + layout.gap);
      if (click.x >= x && click.x <= x + layout.w) {
        survivalCraftAction(SURVIVAL_RECIPES[i].id);
        return;
      }
    }
  }
  // Otherwise face the click and swing at whatever is in reach.
  const point = survivalWorldPoint(click.x, click.y);
  const dx = point.x - game.player.x;
  const dy = point.y - game.player.y;
  const len = Math.hypot(dx, dy) || 1;
  game.player.facingX = dx / len;
  game.player.facingY = dy / len;
  survivalGatherAction();
}

bindSurvivalInput(game.input, canvas, {
  onKey(code) {
    unlockSurvivalSound(game.sound);
  },
  onClick(click) {
    survivalHandleClick(click);
  },
});

function survivalHandleKeys() {
  const input = game.input;
  if (survivalConsumeKey(input, 'Enter')) {
    if (game.screen === 'title' || game.screen === 'over') survivalStart();
    return;
  }
  if (survivalConsumeKey(input, 'KeyR') && game.screen === 'over') {
    survivalStart();
    return;
  }
  if (survivalConsumeKey(input, 'KeyM')) {
    game.sound.muted = !game.sound.muted;
    survivalToast(game.sound.muted ? 'Sound off' : 'Sound on');
  }
  if (game.screen !== 'playing') return;
  if (survivalConsumeKey(input, 'KeyP')) {
    game.paused = !game.paused;
    return;
  }
  if (game.paused) return;
  if (survivalConsumeKey(input, 'Space')) survivalGatherAction();
  if (survivalConsumeKey(input, 'KeyE')) {
    if (eatSurvivalBerry(game.player)) {
      survivalSounds.eat(game.sound);
      survivalToast('Ate a berry (+25 hunger)');
    } else {
      survivalToast('No berries — pick a bush first');
    }
  }
  if (survivalConsumeKey(input, 'KeyQ')) {
    if (eatSurvivalCookedMeat(game.player)) {
      survivalSounds.eat(game.sound);
      survivalToast('Ate cooked meat (+45 hunger)');
    } else {
      survivalToast('No cooked meat — roast some at a campfire (5)');
    }
  }
  for (const recipe of SURVIVAL_RECIPES) {
    if (survivalConsumeKey(input, `Digit${recipe.key}`)) survivalCraftAction(recipe.id);
  }
}

function survivalUpdate(dt) {
  game.time += dt;
  for (const toast of game.toasts) toast.life -= dt;
  game.toasts = game.toasts.filter((t) => t.life > 0);
  if (game.wolfWarning > 0) game.wolfWarning -= dt;

  if (game.screen !== 'playing' || game.paused) return;

  const input = game.input;
  const move = survivalMoveVector(input);
  moveSurvivalPlayer(game.player, move.dx, move.dy, dt, game.world.size);

  const event = tickSurvivalClock(game.clock, dt);
  if (event === 'dusk') survivalToast('Dusk — the night is coming. Get to a fire.');
  if (event === 'nightfall') {
    spawnSurvivalWolves(game.wolves, game.world, game.clock.day, game.random);
    game.wolfWarning = 4;
    survivalSounds.nightChime(game.sound);
    survivalSounds.wolf(game.sound);
  }
  if (event === 'dawn') {
    game.wolves = [];
    survivalToast(`Day ${game.clock.day} — you survived the night!`);
    survivalSounds.dayChime(game.sound);
  }

  const note = tickSurvivalStats(game.player, game.world, isSurvivalNight(game.clock), dt);
  if (note === 'starving') survivalToast('Starving! Eat berries (E) or cooked meat (Q)');
  if (note === 'freezing') survivalToast('Freezing! Get to a campfire, torch or shelter');
  tickSurvivalRegrow(game.world, dt);
  if (tickSurvivalWolves(game.wolves, game.player, dt)) {
    survivalSounds.hurt(game.sound);
    survivalToast('A wolf bit you!');
  }
  game.stats.score = survivalScore();
  if (game.player.health <= 0) survivalGameOver();
}

// ---- fixed screenshot scenes (deterministic, seeded) ----
function applySurvivalShot(mode) {
  game.screen = 'playing';
  game.paused = false;
  const p = game.player;
  if (mode === 'title') {
    game.screen = 'title';
    game.clock.t = 0.2;
    return;
  }
  if (mode === 'day') {
    game.clock.day = 2;
    game.clock.t = 0.28;
    p.inventory = { wood: 14, stone: 9, berry: 6, fiber: 5, meat: 1, cooked: 1 };
    p.hasAxe = true;
    game.world.campfires.push({ x: p.x + 90, y: p.y + 40, flame: 0.3 });
    game.world.shelters.push({ x: p.x - 130, y: p.y + 90 });
    game.stats = { gathered: 23, crafted: 3, wolvesFelled: 0, daysSurvived: 2, score: 276 };
    survivalToast('Day 2 — campfire built, axe crafted, berries gathered');
    return;
  }
  if (mode === 'night') {
    game.clock.day = 2;
    game.clock.t = 0.8;
    p.inventory = { wood: 8, stone: 4, berry: 3, fiber: 2, meat: 2, cooked: 0 };
    p.hasAxe = true;
    p.hasTorch = true;
    p.torchLit = true;
    p.health = 82;
    p.hunger = 61;
    p.warmth = 74;
    game.world.campfires.push({ x: p.x + 80, y: p.y + 30, flame: 0.7 });
    game.wolves = [];
    const spots = [[-260, -140], [240, -180], [300, 120]];
    for (const [ox, oy] of spots) {
      const wolf = { x: p.x + ox, y: p.y + oy, hp: 40, maxHp: 40, speed: 150, biteTimer: 0, flashTimer: 0, howlTimer: 0, wanderX: 0, wanderY: 0 };
      game.wolves.push(wolf);
    }
    game.stats = { gathered: 31, crafted: 4, wolvesFelled: 1, daysSurvived: 2, score: 312 };
    game.wolfWarning = 3;
    return;
  }
  if (mode === 'over') {
    game.screen = 'over';
    game.clock.day = 3;
    game.stats = { gathered: 48, crafted: 5, wolvesFelled: 4, daysSurvived: 3, score: 496 };
    game.bestDay = 3;
  }
}

if (shotMode) applySurvivalShot(shotMode);

// A handle for automated play-testing in the browser; the game never reads it.
window.__emberwood = game;

let last = performance.now();
let frames = 0;
function survivalFrame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  survivalHandleKeys();
  survivalUpdate(dt);
  updateSurvivalCamera(game.camera, game.player, SURVIVAL_CONFIG.viewWidth, SURVIVAL_CONFIG.viewHeight, game.world.size);
  renderSurvivalWorld(ctx, game, game.time);
  if (game.screen === 'playing') drawSurvivalHud(ctx, game);
  if (game.screen === 'title') drawSurvivalTitle(ctx, game);
  if (game.screen === 'over') drawSurvivalGameOver(ctx, game);
  if (game.paused && game.screen === 'playing') drawSurvivalPaused(ctx);
  frames += 1;
  if (frames === 3) window.__shotReady = true;
  requestAnimationFrame(survivalFrame);
}
requestAnimationFrame(survivalFrame);
