// survival-render.js — drawing the island, its creatures and the night.
// One job: paint one frame of the world on the canvas, camera included.

import { SURVIVAL_CONFIG } from './survival-config.js';
import { survivalDarkness } from './survival-daynight.js';

export function createSurvivalCamera() {
  return { x: 0, y: 0 };
}

export function updateSurvivalCamera(camera, player, viewWidth, viewHeight, worldSize) {
  camera.x = Math.max(0, Math.min(worldSize - viewWidth, player.x - viewWidth / 2));
  camera.y = Math.max(0, Math.min(worldSize - viewHeight, player.y - viewHeight / 2));
}

function drawSurvivalTree(ctx, tree, time) {
  const sway = Math.sin(time * 0.9 + tree.x * 0.01) * 2;
  ctx.fillStyle = '#6b4a2b';
  ctx.fillRect(tree.x - 4, tree.y - 6, 8, 16);
  ctx.fillStyle = '#2f7a33';
  ctx.beginPath();
  ctx.arc(tree.x + sway, tree.y - 22, 22 * tree.size, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#3f9a44';
  ctx.beginPath();
  ctx.arc(tree.x - 10 + sway, tree.y - 12, 14 * tree.size, 0, Math.PI * 2);
  ctx.arc(tree.x + 11 + sway, tree.y - 12, 13 * tree.size, 0, Math.PI * 2);
  ctx.fill();
  if (tree.hp < tree.maxHp) drawSurvivalHpBar(ctx, tree.x, tree.y - 48, 34, tree.hp / tree.maxHp);
}

function drawSurvivalRock(ctx, rock) {
  ctx.fillStyle = '#8d9299';
  ctx.beginPath();
  ctx.moveTo(rock.x - 18 * rock.size, rock.y + 8);
  ctx.lineTo(rock.x - 10 * rock.size, rock.y - 14 * rock.size);
  ctx.lineTo(rock.x + 8 * rock.size, rock.y - 16 * rock.size);
  ctx.lineTo(rock.x + 18 * rock.size, rock.y + 6);
  ctx.lineTo(rock.x + 6, rock.y + 12);
  ctx.lineTo(rock.x - 10, rock.y + 12);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#a9adb3';
  ctx.beginPath();
  ctx.moveTo(rock.x - 10 * rock.size, rock.y - 14 * rock.size);
  ctx.lineTo(rock.x + 8 * rock.size, rock.y - 16 * rock.size);
  ctx.lineTo(rock.x + 2, rock.y - 4);
  ctx.closePath();
  ctx.fill();
  if (rock.hp < rock.maxHp) drawSurvivalHpBar(ctx, rock.x, rock.y - 24, 34, rock.hp / rock.maxHp);
}

function drawSurvivalBush(ctx, bush, time) {
  ctx.fillStyle = '#2e6b2f';
  ctx.beginPath();
  ctx.arc(bush.x - 10, bush.y, 12, 0, Math.PI * 2);
  ctx.arc(bush.x + 10, bush.y, 12, 0, Math.PI * 2);
  ctx.arc(bush.x, bush.y - 8, 13, 0, Math.PI * 2);
  ctx.fill();
  if (bush.berries > 0) {
    ctx.fillStyle = '#e23b4e';
    for (let i = 0; i < bush.berries; i++) {
      const a = (i / Math.max(1, bush.berries)) * Math.PI * 2 + time * 0.2;
      ctx.beginPath();
      ctx.arc(bush.x + Math.cos(a) * 10, bush.y - 4 + Math.sin(a) * 7, 3.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function drawSurvivalTuft(ctx, tuft) {
  ctx.strokeStyle = '#c9b458';
  ctx.lineWidth = 2;
  ctx.beginPath();
  for (const off of [-6, -2, 2, 6]) {
    ctx.moveTo(tuft.x + off, tuft.y + 6);
    ctx.lineTo(tuft.x + off * 1.4, tuft.y - 8);
  }
  ctx.stroke();
}

function drawSurvivalMushroom(ctx, m) {
  ctx.fillStyle = '#f5f0e1';
  ctx.fillRect(m.x - 2, m.y, 4, 7);
  ctx.fillStyle = '#d64541';
  ctx.beginPath();
  ctx.arc(m.x, m.y, 8, Math.PI, 0);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(m.x - 3, m.y - 4, 1.6, 0, Math.PI * 2);
  ctx.arc(m.x + 3, m.y - 3, 1.6, 0, Math.PI * 2);
  ctx.fill();
}

function drawSurvivalCampfire(ctx, fire, time) {
  ctx.fillStyle = '#7d7d7d';
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2;
    ctx.beginPath();
    ctx.arc(fire.x + Math.cos(a) * 16, fire.y + Math.sin(a) * 10, 4.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = '#5a3a1e';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(fire.x - 10, fire.y + 2);
  ctx.lineTo(fire.x + 10, fire.y - 2);
  ctx.moveTo(fire.x - 10, fire.y - 2);
  ctx.lineTo(fire.x + 10, fire.y + 2);
  ctx.stroke();
  const flick = Math.sin(time * 9 + fire.flame * 20) * 3 + Math.sin(time * 23) * 1.5;
  ctx.fillStyle = '#ff7a1a';
  ctx.beginPath();
  ctx.moveTo(fire.x - 9, fire.y + 2);
  ctx.quadraticCurveTo(fire.x - 6, fire.y - 18 - flick, fire.x, fire.y - 26 - flick);
  ctx.quadraticCurveTo(fire.x + 6, fire.y - 18 - flick, fire.x + 9, fire.y + 2);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#ffd23f';
  ctx.beginPath();
  ctx.moveTo(fire.x - 5, fire.y + 2);
  ctx.quadraticCurveTo(fire.x - 3, fire.y - 10 - flick * 0.6, fire.x, fire.y - 15 - flick * 0.6);
  ctx.quadraticCurveTo(fire.x + 3, fire.y - 10 - flick * 0.6, fire.x + 5, fire.y + 2);
  ctx.closePath();
  ctx.fill();
}

function drawSurvivalShelter(ctx, s) {
  ctx.fillStyle = '#8a6b3d';
  ctx.beginPath();
  ctx.moveTo(s.x - 26, s.y + 14);
  ctx.lineTo(s.x, s.y - 26);
  ctx.lineTo(s.x + 26, s.y + 14);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#5d4526';
  ctx.beginPath();
  ctx.moveTo(s.x - 10, s.y + 14);
  ctx.lineTo(s.x, s.y - 8);
  ctx.lineTo(s.x + 10, s.y + 14);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#4a3419';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(s.x - 26, s.y + 14);
  ctx.lineTo(s.x, s.y - 26);
  ctx.lineTo(s.x + 26, s.y + 14);
  ctx.stroke();
}

function drawSurvivalWolf(ctx, wolf, time) {
  const flash = wolf.flashTimer > 0;
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  ctx.beginPath();
  ctx.ellipse(wolf.x, wolf.y + 12, 18, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = flash ? '#ffffff' : '#6f7680';
  ctx.beginPath();
  ctx.ellipse(wolf.x, wolf.y, 20, 12, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(wolf.x + 18, wolf.y - 4, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(wolf.x + 14, wolf.y - 12);
  ctx.lineTo(wolf.x + 18, wolf.y - 20);
  ctx.lineTo(wolf.x + 22, wolf.y - 11);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#ff3b30';
  ctx.beginPath();
  ctx.arc(wolf.x + 20, wolf.y - 6, 2.2, 0, Math.PI * 2);
  ctx.fill();
  const wag = Math.sin(time * 6 + wolf.x) * 4;
  ctx.strokeStyle = flash ? '#ffffff' : '#6f7680';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(wolf.x - 18, wolf.y - 2);
  ctx.lineTo(wolf.x - 28, wolf.y - 8 + wag);
  ctx.stroke();
  if (wolf.hp < wolf.maxHp) drawSurvivalHpBar(ctx, wolf.x, wolf.y - 28, 34, wolf.hp / wolf.maxHp);
}

function drawSurvivalPlayer(ctx, player, time) {
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.beginPath();
  ctx.ellipse(player.x, player.y + 14, 16, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  const bob = player.moving ? Math.sin(time * 12) * 2 : 0;
  const hurt = player.hurtTimer > 0;
  ctx.fillStyle = hurt ? '#e05a4e' : '#3f7d4e';
  ctx.beginPath();
  ctx.arc(player.x, player.y + bob, player.radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f2c89b';
  ctx.beginPath();
  ctx.arc(player.x, player.y - 4 + bob, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#5a3a1e';
  ctx.beginPath();
  ctx.arc(player.x, player.y - 7 + bob, 9, Math.PI, 0);
  ctx.fill();
  // Eyes look where the player faces.
  ctx.fillStyle = '#222';
  ctx.beginPath();
  ctx.arc(player.x + player.facingX * 4 - 3, player.y - 4 + player.facingY * 3 + bob, 1.6, 0, Math.PI * 2);
  ctx.arc(player.x + player.facingX * 4 + 3, player.y - 4 + player.facingY * 3 + bob, 1.6, 0, Math.PI * 2);
  ctx.fill();
  // Axe in hand.
  if (player.hasAxe) {
    const swing = player.swingTimer > 0 ? Math.sin((0.25 - player.swingTimer) / 0.25 * Math.PI) * -1.2 : 0;
    const angle = Math.atan2(player.facingY, player.facingX) + swing;
    ctx.save();
    ctx.translate(player.x, player.y + bob);
    ctx.rotate(angle);
    ctx.strokeStyle = '#6b4a2b';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(8, 0);
    ctx.lineTo(24, 0);
    ctx.stroke();
    ctx.fillStyle = '#9aa0a8';
    ctx.beginPath();
    ctx.moveTo(24, -7);
    ctx.lineTo(32, 0);
    ctx.lineTo(24, 7);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  // Torch flame.
  if (player.torchLit) {
    const fx = player.x - player.facingX * 18;
    const fy = player.y - player.facingY * 18 - 6 + bob;
    ctx.fillStyle = '#ff7a1a';
    ctx.beginPath();
    ctx.arc(fx, fy, 5 + Math.sin(time * 11) * 1.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffd23f';
    ctx.beginPath();
    ctx.arc(fx, fy, 2.6, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawSurvivalHpBar(ctx, x, y, width, frac) {
  ctx.fillStyle = 'rgba(0,0,0,0.55)';
  ctx.fillRect(x - width / 2, y, width, 5);
  ctx.fillStyle = frac > 0.5 ? '#58c96b' : frac > 0.25 ? '#f2c14e' : '#e05a4e';
  ctx.fillRect(x - width / 2, y, width * Math.max(0, frac), 5);
}

export function renderSurvivalWorld(ctx, game, time) {
  const { world, player, wolves, clock, camera } = game;
  const viewW = SURVIVAL_CONFIG.viewWidth;
  const viewH = SURVIVAL_CONFIG.viewHeight;
  const darkness = survivalDarkness(clock);

  ctx.save();
  ctx.translate(-camera.x, -camera.y);

  // Ground and the water that hems the island in.
  ctx.fillStyle = '#2f6fb2';
  ctx.fillRect(camera.x - 40, camera.y - 40, viewW + 80, viewH + 80);
  ctx.fillStyle = '#69a84f';
  ctx.fillRect(40, 40, world.size - 80, world.size - 80);
  ctx.fillStyle = '#d9c98a';
  ctx.fillRect(40, 40, world.size - 80, 26);
  ctx.fillRect(40, world.size - 66, world.size - 80, 26);
  ctx.fillRect(40, 40, 26, world.size - 80);
  ctx.fillRect(world.size - 66, 40, 26, world.size - 80);
  ctx.fillStyle = '#5d9c46';
  ctx.fillRect(66, 66, world.size - 132, world.size - 132);

  // Decorative grass and flowers, only near the camera.
  const vx0 = camera.x - 40;
  const vy0 = camera.y - 40;
  const vx1 = camera.x + viewW + 40;
  const vy1 = camera.y + viewH + 40;
  ctx.strokeStyle = '#4e8f3e';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  for (const g of world.grass) {
    if (g.x < vx0 || g.x > vx1 || g.y < vy0 || g.y > vy1) continue;
    ctx.moveTo(g.x, g.y);
    ctx.lineTo(g.x + g.lean, g.y - g.tall);
  }
  ctx.stroke();
  for (const f of world.flowers) {
    if (f.x < vx0 || f.x > vx1 || f.y < vy0 || f.y > vy1) continue;
    ctx.fillStyle = f.color;
    ctx.beginPath();
    ctx.arc(f.x, f.y, 3, 0, Math.PI * 2);
    ctx.fill();
  }

  // Everything with a place in the world, painted back to front.
  const drawables = [];
  for (const t of world.trees) if (t.hp > 0) drawables.push({ y: t.y, draw: () => drawSurvivalTree(ctx, t, time) });
  for (const r of world.rocks) if (r.hp > 0) drawables.push({ y: r.y, draw: () => drawSurvivalRock(ctx, r) });
  for (const b of world.bushes) drawables.push({ y: b.y, draw: () => drawSurvivalBush(ctx, b, time) });
  for (const t of world.tufts) if (t.fiber > 0) drawables.push({ y: t.y, draw: () => drawSurvivalTuft(ctx, t) });
  for (const m of world.mushrooms) if (!m.taken) drawables.push({ y: m.y, draw: () => drawSurvivalMushroom(ctx, m) });
  for (const s of world.shelters) drawables.push({ y: s.y, draw: () => drawSurvivalShelter(ctx, s) });
  for (const f of world.campfires) drawables.push({ y: f.y, draw: () => drawSurvivalCampfire(ctx, f, time) });
  for (const w of wolves) if (w.hp > 0) drawables.push({ y: w.y, draw: () => drawSurvivalWolf(ctx, w, time) });
  drawables.push({ y: player.y, draw: () => drawSurvivalPlayer(ctx, player, time) });
  drawables.sort((a, b) => a.y - b.y);
  for (const d of drawables) d.draw();

  ctx.restore();

  // Night: a dark veil with holes of light around fires, the torch and you.
  if (darkness > 0.02) {
    const light = document.createElement('canvas');
    light.width = viewW;
    light.height = viewH;
    const lctx = light.getContext('2d');
    lctx.fillStyle = `rgba(4, 8, 32, ${0.82 * darkness})`;
    lctx.fillRect(0, 0, viewW, viewH);
    lctx.globalCompositeOperation = 'destination-out';
    const punch = (wx, wy, radius, strength) => {
      const sx = wx - camera.x;
      const sy = wy - camera.y;
      if (sx < -radius || sx > viewW + radius || sy < -radius || sy > viewH + radius) return;
      const grad = lctx.createRadialGradient(sx, sy, radius * 0.15, sx, sy, radius);
      grad.addColorStop(0, `rgba(0,0,0,${strength})`);
      grad.addColorStop(1, 'rgba(0,0,0,0)');
      lctx.fillStyle = grad;
      lctx.beginPath();
      lctx.arc(sx, sy, radius, 0, Math.PI * 2);
      lctx.fill();
    };
    for (const f of world.campfires) punch(f.x, f.y, SURVIVAL_CONFIG.campfireLightRadius, 0.95);
    if (player.torchLit) punch(player.x, player.y, SURVIVAL_CONFIG.torchLightRadius, 0.9);
    punch(player.x, player.y, SURVIVAL_CONFIG.playerLightRadius, 0.55);
    ctx.drawImage(light, 0, 0);
  }
}
