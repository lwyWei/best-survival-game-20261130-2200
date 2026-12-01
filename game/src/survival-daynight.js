// survival-daynight.js — the day/night cycle.
// One job: track the time of day, name the phase, and say how dark it is.

import { SURVIVAL_CONFIG } from './survival-config.js';

export function createSurvivalClock() {
  return { day: 1, t: 0.08 };
}

// Advance the clock by dt seconds. Returns 'nightfall' when night begins,
// 'dawn' when a new day breaks, otherwise null.
export function tickSurvivalClock(clock, dt) {
  const cfg = SURVIVAL_CONFIG;
  const before = clock.t;
  clock.t += dt / cfg.dayLengthSeconds;
  if (clock.t >= 1) {
    clock.t -= 1;
    clock.day += 1;
    return 'dawn';
  }
  if (before < cfg.dayFraction && clock.t >= cfg.dayFraction) return 'dusk';
  if (before < cfg.duskFraction && clock.t >= cfg.duskFraction) return 'nightfall';
  return null;
}

export function survivalPhase(clock) {
  const cfg = SURVIVAL_CONFIG;
  if (clock.t < cfg.dayFraction) return 'day';
  if (clock.t < cfg.duskFraction) return 'dusk';
  if (clock.t < 0.95) return 'night';
  return 'dawn';
}

export function isSurvivalNight(clock) {
  const phase = survivalPhase(clock);
  return phase === 'night' || phase === 'dusk';
}

// 0 in full daylight, 1 in the dead of night. Dusk and dawn blend.
export function survivalDarkness(clock) {
  const cfg = SURVIVAL_CONFIG;
  const t = clock.t;
  if (t < cfg.dayFraction) return 0;
  if (t < cfg.duskFraction) return (t - cfg.dayFraction) / (cfg.duskFraction - cfg.dayFraction) * 0.85;
  if (t < 0.95) return 0.85;
  return 0.85 * (1 - (t - 0.95) / 0.05);
}

// Where the sun or moon sits on the HUD clock dial, as an angle.
export function survivalClockAngle(clock) {
  return clock.t * Math.PI * 2 - Math.PI / 2;
}
