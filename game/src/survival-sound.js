// survival-sound.js — synthesised sound effects, no audio files.
// One job: every chop, pickup, craft and growl as WebAudio oscillators.

export function createSurvivalSound() {
  return { ctx: null, muted: false, unlocked: false };
}

// Call from a user gesture; browsers block audio before one.
export function unlockSurvivalSound(sound) {
  if (sound.unlocked) return;
  try {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;
    sound.ctx = new Ctx();
    sound.unlocked = true;
  } catch {
    sound.ctx = null;
  }
}

function survivalTone(sound, freq, dur, type, vol, slideTo) {
  if (!sound.ctx || sound.muted) return;
  try {
    const ctx = sound.ctx;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), ctx.currentTime + dur);
    gain.gain.setValueAtTime(vol, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + dur);
  } catch {
    // Sound is garnish: never let it break the game.
  }
}

function survivalNoise(sound, dur, vol, lowFreq) {
  if (!sound.ctx || sound.muted) return;
  try {
    const ctx = sound.ctx;
    const len = Math.floor(ctx.sampleRate * dur);
    const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = lowFreq;
    const gain = ctx.createGain();
    gain.gain.value = vol;
    src.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    src.start();
  } catch {
    // Sound is garnish.
  }
}

export const survivalSounds = {
  chop(sound) { survivalNoise(sound, 0.09, 0.25, 900); survivalTone(sound, 140, 0.08, 'triangle', 0.12, 70); },
  pickup(sound) { survivalTone(sound, 660, 0.09, 'sine', 0.14, 990); },
  craft(sound) { survivalTone(sound, 523, 0.12, 'sine', 0.14); survivalTone(sound, 784, 0.18, 'sine', 0.12); },
  eat(sound) { survivalTone(sound, 300, 0.1, 'sine', 0.12, 520); },
  hurt(sound) { survivalTone(sound, 110, 0.25, 'sawtooth', 0.18, 55); survivalNoise(sound, 0.15, 0.15, 500); },
  wolf(sound) { survivalTone(sound, 90, 0.7, 'sawtooth', 0.1, 60); survivalTone(sound, 135, 0.6, 'sawtooth', 0.06, 70); },
  dayChime(sound) { survivalTone(sound, 523, 0.25, 'sine', 0.1); survivalTone(sound, 659, 0.25, 'sine', 0.1); survivalTone(sound, 784, 0.4, 'sine', 0.1); },
  nightChime(sound) { survivalTone(sound, 220, 0.4, 'sine', 0.1, 165); },
  gameOver(sound) { survivalTone(sound, 330, 0.4, 'triangle', 0.14, 220); survivalTone(sound, 220, 0.6, 'triangle', 0.14, 110); },
};
