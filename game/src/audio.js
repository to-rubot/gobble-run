// All sound is synthesised live with WebAudio — no audio files, nothing to load.
// A soft gobble for the turkey, a happy chirp for corn, a clang for a knife, a
// low thud for an oven, and a little two-note fanfare when the gate is reached.

let audioContext = null;
let muted = false;

export function setMuted(value) {
  muted = value;
}

export function isMuted() {
  return muted;
}

function ensureContext() {
  if (muted) return null;
  if (!audioContext) {
    const Ctor = window.AudioContext || window.webkitAudioContext;
    if (!Ctor) return null;
    audioContext = new Ctor();
  }
  if (audioContext.state === 'suspended') void audioContext.resume();
  return audioContext;
}

function tone({ frequency = 440, end = null, duration = 0.15, type = 'sine', gain = 0.12, delay = 0 }) {
  const ctx = ensureContext();
  if (!ctx) return;
  const start = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const amp = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(frequency, start);
  if (end !== null) osc.frequency.exponentialRampToValueAtTime(Math.max(30, end), start + duration);
  amp.gain.setValueAtTime(gain, start);
  amp.gain.exponentialRampToValueAtTime(0.001, start + duration);
  osc.connect(amp).connect(ctx.destination);
  osc.start(start);
  osc.stop(start + duration + 0.02);
}

export const sfx = {
  gobble() {
    // A wobbly descending warble: the turkey's opinion of the whole situation.
    for (let i = 0; i < 4; i += 1) {
      tone({ frequency: 620 - i * 60, end: 380, duration: 0.07, type: 'sawtooth', gain: 0.05, delay: i * 0.06 });
    }
  },
  corn() {
    tone({ frequency: 880, end: 1320, duration: 0.1, type: 'triangle', gain: 0.1 });
    tone({ frequency: 1320, duration: 0.08, type: 'triangle', gain: 0.06, delay: 0.07 });
  },
  jump() {
    tone({ frequency: 300, end: 640, duration: 0.16, type: 'sine', gain: 0.08 });
  },
  hit() {
    tone({ frequency: 160, end: 60, duration: 0.28, type: 'square', gain: 0.12 });
    tone({ frequency: 90, duration: 0.2, type: 'sawtooth', gain: 0.08, delay: 0.03 });
  },
  clang() {
    tone({ frequency: 2100, end: 1500, duration: 0.12, type: 'square', gain: 0.05 });
    tone({ frequency: 3200, duration: 0.06, type: 'square', gain: 0.03, delay: 0.02 });
  },
  dodge() {
    tone({ frequency: 500, end: 760, duration: 0.08, type: 'sine', gain: 0.045 });
  },
  escaped() {
    const notes = [523, 659, 784, 1046];
    notes.forEach((frequency, i) => tone({ frequency, duration: 0.22, type: 'triangle', gain: 0.1, delay: i * 0.11 }));
  },
  caught() {
    const notes = [392, 330, 262, 196];
    notes.forEach((frequency, i) => tone({ frequency, duration: 0.24, type: 'sawtooth', gain: 0.06, delay: i * 0.13 }));
  },
};
