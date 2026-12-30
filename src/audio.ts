// Procedural Web Audio API sound synthesizer — zero external audio files

let audioCtx: AudioContext | null = null;
let muted = false;

let musicGain: GainNode | null = null;
let musicTimer: number | null = null;
let musicStep = 0;

function ensureCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;
    audioCtx = new AudioCtx();
  }
  if (audioCtx.state === 'suspended' && !muted) {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function getCtx(): AudioContext | null {
  if (muted) return null;
  return ensureCtx();
}

function playMusicNote(
  ctx: AudioContext,
  dest: AudioNode,
  freq: number,
  duration: number,
  type: OscillatorType,
  peak: number,
  attack = 0.02,
  detune = 0,
) {
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  if (detune) osc.detune.setValueAtTime(detune, now);
  g.gain.setValueAtTime(0.0001, now);
  g.gain.linearRampToValueAtTime(peak, now + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, now + duration);
  osc.connect(g);
  g.connect(dest);
  osc.start(now);
  osc.stop(now + duration + 0.05);
}

// Starry Elqui Valley night loop: warm Dm - Bb - C - A / Dm - F - Gm - A Andean arpeggios + soft quena flute
const CHORD_ARPS: number[][] = [
  [293.66, 349.23, 440.0, 587.33], // Dm
  [233.08, 293.66, 349.23, 466.16], // Bb
  [261.63, 329.63, 392.0, 523.25], // C
  [220.0, 277.18, 329.63, 440.0], // A
  [293.66, 349.23, 440.0, 587.33], // Dm
  [174.61, 261.63, 349.23, 440.0], // F
  [196.0, 293.66, 392.0, 466.16], // Gm
  [220.0, 329.63, 440.0, 554.37], // A
];
const BASS_ROOTS: number[] = [146.83, 116.54, 130.81, 110.0, 146.83, 174.61, 196.0, 110.0];
const FLUTE_MELODY: Array<number | null> = [
  587.33, null, 659.25, 587.33, 523.25, null, 440.0, null,
  466.16, null, 587.33, null, 523.25, 466.16, 440.0, null,
  523.25, null, 587.33, 659.25, 783.99, null, 659.25, null,
  554.37, null, 440.0, null, 523.25, 493.88, 440.0, null,
  587.33, 698.46, 880.0, null, 783.99, 698.46, 587.33, null,
  523.25, null, 698.46, null, 659.25, 587.33, 523.25, null,
  587.33, null, 698.46, 587.33, 523.25, null, 466.16, null,
  440.0, null, 554.37, null, 440.0, null, null, null,
];

function tickBackgroundMusic() {
  if (muted) return;
  const ctx = audioCtx;
  if (!ctx || ctx.state !== 'running' || !musicGain) return;

  const step = musicStep % 64;
  const bar = Math.floor(step / 8);
  const sub = step % 8;
  const arp = CHORD_ARPS[bar];

  // Warm plucked nylon guitar / charango arpeggio
  const arpOrder = [0, 1, 2, 3, 2, 1, 3, 2];
  const arpFreq = arp[arpOrder[sub]];
  playMusicNote(ctx, musicGain, arpFreq, 0.56, 'triangle', sub === 0 ? 0.08 : 0.055, 0.014);
  if (sub === 0 || sub === 4) {
    playMusicNote(ctx, musicGain, BASS_ROOTS[bar], 1.15, 'sine', 0.095, 0.03);
  }

  // Soft quena-inspired night melody floating above
  const mFreq = FLUTE_MELODY[step];
  if (mFreq !== null) {
    playMusicNote(ctx, musicGain, mFreq, 0.85, 'sine', 0.052, 0.06, 2);
    playMusicNote(ctx, musicGain, mFreq * 2, 0.55, 'sine', 0.012, 0.05);
  }

  // Ultra-subtle Elqui night cricket shimmer every few beats
  if (step % 16 === 6 || step % 16 === 13) {
    playMusicNote(ctx, musicGain, 3920, 0.09, 'sine', 0.008, 0.01);
  }

  musicStep = (musicStep + 1) % 64;
}

export function startBackgroundMusic() {
  if (typeof window === 'undefined') return;
  const ctx = ensureCtx();
  if (!ctx) return;
  if (!musicGain) {
    musicGain = ctx.createGain();
    musicGain.gain.setValueAtTime(muted ? 0 : 0.42, ctx.currentTime);
    const lpf = ctx.createBiquadFilter();
    lpf.type = 'lowpass';
    lpf.frequency.setValueAtTime(2400, ctx.currentTime);
    musicGain.connect(lpf);
    lpf.connect(ctx.destination);
  }
  if (musicTimer === null) {
    musicTimer = window.setInterval(tickBackgroundMusic, 340);
  }
}

export function stopBackgroundMusic() {
  if (musicTimer !== null) {
    clearInterval(musicTimer);
    musicTimer = null;
  }
}

export function setAudioMuted(next: boolean) {
  muted = next;
  if (musicGain && audioCtx) {
    musicGain.gain.setTargetAtTime(muted ? 0 : 0.42, audioCtx.currentTime, 0.08);
  }
  if (!muted && audioCtx?.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
}

export function unlockAudio() {
  getCtx();
  startBackgroundMusic();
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

export function playPeeSplash() {
  tone(520, 420, 0.08, 'sine', 0.055, 0);
  tone(480, 390, 0.08, 'sine', 0.05, 0.09);
  tone(560, 460, 0.09, 'sine', 0.05, 0.18);
  tone(660, 880, 0.16, 'triangle', 0.08, 0.28);
}

export function playPigeonCatch() {
  tone(640, 980, 0.09, 'sine', 0.09, 0);
  tone(880, 1260, 0.1, 'triangle', 0.08, 0.07);
}

export function playGoldenBark() {
  tone(280, 175, 0.11, 'triangle', 0.12, 0);
  tone(320, 210, 0.12, 'sine', 0.1, 0.11);
}

export function playSniffPop() {
  tone(340, 480, 0.06, 'sine', 0.07, 0);
  tone(380, 520, 0.06, 'sine', 0.065, 0.09);
}

export function playHeartChime() {
  tone(659.25, 659.25, 0.18, 'sine', 0.065, 0);
  tone(987.77, 987.77, 0.22, 'sine', 0.055, 0.09);
}

export function playCountdownBeep(isGo: boolean) {
  if (isGo) {
    tone(587.33, 880, 0.22, 'triangle', 0.15, 0);
    tone(880, 1174.66, 0.34, 'sine', 0.13, 0.06);
  } else {
    tone(440, 420, 0.14, 'triangle', 0.12, 0);
  }
}

export function playKoposBark() {
  // Cute double-yap energetic bark for Kopos!
  tone(380, 560, 0.075, 'triangle', 0.13, 0);
  tone(520, 290, 0.085, 'sawtooth', 0.07, 0.02);
  tone(410, 610, 0.07, 'triangle', 0.11, 0.13);
  tone(560, 310, 0.08, 'sawtooth', 0.06, 0.15);
}

export function playChallengeResult(won: boolean) {
  if (won) {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, i) => tone(n, n * 1.02, 0.25, 'triangle', 0.13, i * 0.08));
  } else {
    tone(320, 260, 0.18, 'triangle', 0.11, 0);
    tone(250, 190, 0.28, 'sine', 0.11, 0.16);
  }
}
