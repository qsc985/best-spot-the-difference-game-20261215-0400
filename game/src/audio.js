// Twinlight Tales — all sound is synthesised with WebAudio: soft chimes for
// finds, a dull thock for mistakes, a little harp arpeggio for finishing a
// picture, and a slow music-box loop underneath. No audio files, no network.

let ctx = null;
let master = null;
let muted = false;
let musicTimer = null;
let step = 0;

// A gentle pentatonic music-box figure (C major, wandering).
const MELODY = [523.25, 587.33, 659.25, 783.99, 659.25, 587.33, 440.0, 523.25,
  587.33, 659.25, 880.0, 783.99, 659.25, 587.33, 523.25, 392.0];
const BASS = [130.81, 174.61, 196.0, 164.81];

function ensure() {
  if (ctx) {
    if (ctx.state === 'suspended') ctx.resume();
    return true;
  }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return false;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = muted ? 0 : 0.55;
  master.connect(ctx.destination);
  return true;
}

function tone(freq, { type = 'sine', dur = 0.4, gain = 0.16, delay = 0, glide = null } = {}) {
  if (!ctx) return;
  const t0 = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const env = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (glide) osc.frequency.exponentialRampToValueAtTime(glide, t0 + dur);
  env.gain.setValueAtTime(0, t0);
  env.gain.linearRampToValueAtTime(gain, t0 + 0.012);
  env.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(env).connect(master);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

function musicBox() {
  if (!ctx || muted) return;
  const note = MELODY[step % MELODY.length];
  tone(note, { type: 'triangle', dur: 1.15, gain: 0.055 });
  tone(note * 2, { type: 'sine', dur: 0.5, gain: 0.014 });
  if (step % 4 === 0) {
    tone(BASS[(step / 4) % BASS.length], { type: 'sine', dur: 2.4, gain: 0.05 });
  }
  step += 1;
}

export const sound = {
  // Call from the first user gesture; starts the music-box loop.
  unlock() {
    if (!ensure()) return;
    if (!musicTimer) {
      musicBox();
      musicTimer = setInterval(musicBox, 620);
    }
  },
  toggleMute() {
    muted = !muted;
    if (master) master.gain.value = muted ? 0 : 0.55;
    return muted;
  },
  get muted() {
    return muted;
  },
  // A find: two-note chime that climbs as more differences are ringed.
  found(count) {
    if (!ensure()) return;
    const base = 659.25 * Math.pow(2, Math.min(count, 10) / 12);
    tone(base, { type: 'triangle', dur: 0.5, gain: 0.17 });
    tone(base * 1.5, { type: 'sine', dur: 0.65, gain: 0.13, delay: 0.07 });
    tone(base * 2, { type: 'sine', dur: 0.4, gain: 0.05, delay: 0.07 });
  },
  mistake() {
    if (!ensure()) return;
    tone(196, { type: 'sine', dur: 0.22, gain: 0.14, glide: 147 });
    tone(98, { type: 'triangle', dur: 0.2, gain: 0.08 });
  },
  hint() {
    if (!ensure()) return;
    tone(1174.66, { type: 'sine', dur: 0.7, gain: 0.07 });
    tone(1567.98, { type: 'sine', dur: 0.9, gain: 0.05, delay: 0.12 });
  },
  click() {
    if (!ensure()) return;
    tone(880, { type: 'triangle', dur: 0.09, gain: 0.06 });
  },
  levelComplete() {
    if (!ensure()) return;
    [523.25, 659.25, 783.99, 1046.5, 1318.51].forEach((f, i) => {
      tone(f, { type: 'triangle', dur: 0.9, gain: 0.13, delay: i * 0.11 });
    });
  },
  gameComplete() {
    if (!ensure()) return;
    [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5, 1318.51, 1567.98].forEach((f, i) => {
      tone(f, { type: 'triangle', dur: 1.1, gain: 0.13, delay: i * 0.14 });
    });
    tone(261.63, { type: 'sine', dur: 2.6, gain: 0.07, delay: 0.2 });
  },
};
