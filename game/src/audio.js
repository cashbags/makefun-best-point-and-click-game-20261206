// MOTHWICK — audio: all sound is synthesised in the browser with WebAudio.
// No sound files, no network: a low dusk drone under everything, a plucked
// chime for pickups, a struck bell for the tower, and a soft whoosh when
// the lantern lights. Muted until the first click (browser policy), and
// the M key or the top-bar button toggles it.
export function createAudio() {
  return { ctx: null, muted: false, drone: null };
}

function ensureCtx(audio) {
  if (audio.ctx) return audio.ctx;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  audio.ctx = new AC();
  return audio.ctx;
}

function startDrone(audio) {
  const ctx = audio.ctx;
  if (!ctx || audio.drone) return;
  const gain = ctx.createGain();
  gain.gain.value = 0.035;
  gain.connect(ctx.destination);
  const oscA = ctx.createOscillator();
  oscA.type = 'sine';
  oscA.frequency.value = 55;
  const oscB = ctx.createOscillator();
  oscB.type = 'triangle';
  oscB.frequency.value = 82.4;
  const gainB = ctx.createGain();
  gainB.gain.value = 0.4;
  oscA.connect(gain);
  oscB.connect(gainB);
  gainB.connect(gain);
  oscA.start();
  oscB.start();
  audio.drone = { gain, oscA, oscB };
}

// Call from the first user gesture. Safe to call repeatedly.
export function unlockAudio(audio) {
  const ctx = ensureCtx(audio);
  if (!ctx) return;
  if (ctx.state === 'suspended') ctx.resume();
  startDrone(audio);
}

export function toggleMute(audio) {
  audio.muted = !audio.muted;
  if (audio.drone) audio.drone.gain.gain.value = audio.muted ? 0 : 0.035;
  return audio.muted;
}

function tone(audio, freq, dur, type, vol, when = 0) {
  const ctx = audio.ctx;
  if (!ctx || audio.muted) return;
  const t0 = ctx.currentTime + when;
  const osc = ctx.createOscillator();
  osc.type = type;
  osc.frequency.value = freq;
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0, t0);
  gain.gain.linearRampToValueAtTime(vol, t0 + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

// Two-note pluck when Wren picks something up.
export function playPickup(audio) {
  tone(audio, 660, 0.35, 'sine', 0.12);
  tone(audio, 990, 0.5, 'sine', 0.08, 0.08);
}

// A struck bell: a fundamental with inharmonic partials that decay.
export function playBell(audio) {
  tone(audio, 220, 2.2, 'sine', 0.16);
  tone(audio, 331, 1.6, 'sine', 0.08);
  tone(audio, 554, 1.1, 'sine', 0.05);
}

// The lantern lighting: a rising shimmer, then a warm held note.
export function playFlame(audio) {
  tone(audio, 330, 0.4, 'triangle', 0.08);
  tone(audio, 495, 0.6, 'triangle', 0.08, 0.1);
  tone(audio, 660, 1.2, 'sine', 0.1, 0.2);
}

// A soft wooden knock for locked doors and drawers.
export function playKnock(audio) {
  tone(audio, 140, 0.12, 'square', 0.06);
  tone(audio, 110, 0.12, 'square', 0.05, 0.07);
}
