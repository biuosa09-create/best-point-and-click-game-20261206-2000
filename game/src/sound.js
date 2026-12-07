// The Clockmaker's Cottage: every sound is synthesized with the Web Audio API.
// No audio files, no network — just oscillators, envelopes and a little noise.
let audioContext = null;

function context() {
  if (audioContext === null) {
    try {
      const AudioCtx = window.AudioContext ?? window.webkitAudioContext;
      audioContext = AudioCtx ? new AudioCtx() : null;
    } catch {
      audioContext = null;
    }
  }
  if (audioContext !== null && audioContext.state === 'suspended') audioContext.resume().catch(() => {});
  return audioContext;
}

function tone(freq, startAt, duration, type, volume) {
  const ctx = context();
  if (ctx === null) return;
  const oscillator = ctx.createOscillator();
  const gain = ctx.createGain();
  oscillator.type = type;
  oscillator.frequency.setValueAtTime(freq, ctx.currentTime + startAt);
  gain.gain.setValueAtTime(0, ctx.currentTime + startAt);
  gain.gain.linearRampToValueAtTime(volume, ctx.currentTime + startAt + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + startAt + duration);
  oscillator.connect(gain);
  gain.connect(ctx.destination);
  oscillator.start(ctx.currentTime + startAt);
  oscillator.stop(ctx.currentTime + startAt + duration + 0.05);
}

function noiseBurst(startAt, duration, volume) {
  const ctx = context();
  if (ctx === null) return;
  const length = Math.floor(ctx.sampleRate * duration);
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let index = 0; index < length; index += 1) data[index] = (Math.random() * 2 - 1) * (1 - index / length);
  const source = ctx.createBufferSource();
  source.buffer = buffer;
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(volume, ctx.currentTime + startAt);
  gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + startAt + duration);
  source.connect(gain);
  gain.connect(ctx.destination);
  source.start(ctx.currentTime + startAt);
}

/** Play one named sound: blip, pickup, pour, purr, wind, win. */
export function playSound(name, muted) {
  if (muted) return;
  switch (name) {
    case 'blip':
      tone(660, 0, 0.07, 'sine', 0.12);
      break;
    case 'pickup':
      tone(523, 0, 0.09, 'triangle', 0.16);
      tone(784, 0.08, 0.14, 'triangle', 0.16);
      break;
    case 'pour':
      noiseBurst(0, 0.35, 0.1);
      tone(320, 0.05, 0.3, 'sine', 0.05);
      break;
    case 'purr':
      tone(90, 0, 0.5, 'sawtooth', 0.06);
      tone(135, 0.1, 0.4, 'sawtooth', 0.04);
      break;
    case 'wind':
      tone(392, 0, 0.12, 'triangle', 0.16);
      tone(494, 0.12, 0.12, 'triangle', 0.16);
      tone(587, 0.24, 0.12, 'triangle', 0.16);
      tone(784, 0.36, 0.25, 'triangle', 0.18);
      break;
    case 'win':
      [523, 659, 784, 1047].forEach((freq, index) => tone(freq, index * 0.14, 0.3, 'triangle', 0.18));
      tone(1319, 0.56, 0.6, 'sine', 0.14);
      break;
    default:
      break;
  }
}

/** Unlock audio on the first user gesture (browsers require one). */
export function unlockAudio() {
  context();
}
