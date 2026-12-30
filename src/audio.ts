// Procedural Web Audio API sound synthesizer — zero external audio files

let audioCtx: AudioContext | null = null;
let muted = false;

function getCtx(): AudioContext | null {
  if (muted || typeof window === 'undefined') return null;
  if (!audioCtx) {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;
    audioCtx = new AudioCtx();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export function setAudioMuted(next: boolean) {
  muted = next;
}

export function unlockAudio() {
  getCtx();
}

function tone(
  freqStart: number,
  freqEnd: number,
  duration: number,
  type: OscillatorType = 'sine',
  volume = 0.14,
  delay = 0,
) {
  const ctx = getCtx();
  if (!ctx) return;
  const now = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freqStart, now);
  if (freqEnd !== freqStart) {
    osc.frequency.exponentialRampToValueAtTime(Math.max(40, freqEnd), now + duration);
  }
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(volume, now + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + duration + 0.02);
}

export function playJump(isDouble: boolean) {
  if (isDouble) {
    tone(420, 760, 0.16, 'triangle', 0.13, 0);
    tone(660, 980, 0.14, 'sine', 0.08, 0.05);
  } else {
    tone(240, 440, 0.14, 'triangle', 0.12, 0);
  }
}

export function playTrashKnock() {
  tone(210, 90, 0.16, 'square', 0.08, 0);
  tone(360, 170, 0.11, 'triangle', 0.1, 0.05);
  tone(520, 310, 0.09, 'sine', 0.07, 0.11);
}

export function playTrashRestore() {
  tone(260, 360, 0.12, 'sine', 0.08, 0);
  tone(340, 410, 0.14, 'triangle', 0.07, 0.09);
}

export function playStarFanfare() {
  const notes = [523.25, 659.25, 783.99, 1046.5];
  notes.forEach((n, i) => {
    tone(n, n * 1.02, 0.28, 'triangle', 0.13, i * 0.09);
    tone(n * 2, n * 2, 0.22, 'sine', 0.04, i * 0.09);
  });
}

export function playNevaGreet() {
  tone(290, 210, 0.18, 'sine', 0.08, 0);
  tone(230, 195, 0.22, 'sine', 0.06, 0.16);
}

export function playKick() {
  tone(170, 55, 0.18, 'sawtooth', 0.11, 0);
  tone(110, 70, 0.14, 'square', 0.06, 0.02);
}

export function playBagGrab() {
  tone(320, 540, 0.1, 'triangle', 0.11, 0);
  tone(520, 680, 0.09, 'sine', 0.07, 0.06);
}

export function playBagDrop() {
  tone(420, 220, 0.11, 'triangle', 0.09, 0);
}

export function playCandyEat() {
  tone(520, 740, 0.08, 'triangle', 0.1, 0);
  tone(640, 880, 0.09, 'triangle', 0.1, 0.08);
  tone(780, 1040, 0.13, 'sine', 0.09, 0.16);
}

export function playShoo() {
  tone(260, 130, 0.15, 'square', 0.07, 0);
}

export function playKidTumble() {
  tone(480, 160, 0.22, 'triangle', 0.11, 0);
  tone(220, 110, 0.18, 'sine', 0.09, 0.12);
}

export function playBigDogBark() {
  tone(190, 95, 0.12, 'sawtooth', 0.11, 0);
  tone(150, 82, 0.14, 'square', 0.07, 0.09);
}

export function playDoveChirp() {
  tone(820, 1080, 0.08, 'sine', 0.09, 0);
  tone(940, 1180, 0.09, 'sine', 0.07, 0.08);
}

export function playMidnaPurr() {
  tone(260, 340, 0.14, 'triangle', 0.09, 0);
  tone(380, 480, 0.18, 'sine', 0.08, 0.1);
}

export function playPropBreak() {
  tone(420, 140, 0.11, 'square', 0.075, 0);
  tone(640, 260, 0.09, 'triangle', 0.085, 0.03);
  tone(290, 110, 0.13, 'sawtooth', 0.055, 0.06);
}

export function playBushRustle() {
  tone(190, 260, 0.08, 'triangle', 0.05, 0);
  tone(280, 170, 0.1, 'sine', 0.045, 0.05);
}

export function playKidBounce() {
  tone(180, 310, 0.12, 'sine', 0.085, 0);
  tone(150, 240, 0.1, 'triangle', 0.06, 0.14);
}

