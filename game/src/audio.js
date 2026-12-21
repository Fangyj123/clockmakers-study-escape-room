// Synthesised sound for The Tide Ledger. No audio files: every click, clunk
// and chime is a small WebAudio gesture, so the game stays offline and light.

export class SoundBank {
  constructor() {
    this.context = null;
    this.enabled = true;
  }

  ensureContext() {
    if (!this.context) {
      const AudioCtor = window.AudioContext || window.webkitAudioContext;
      if (AudioCtor) this.context = new AudioCtor();
    }
    if (this.context && this.context.state === 'suspended') {
      this.context.resume();
    }
    return this.context;
  }

  setEnabled(enabled) {
    this.enabled = enabled;
    if (enabled) this.ensureContext();
  }

  tone({ frequency = 440, endFrequency = null, duration = 0.12, type = 'sine', gain = 0.12, delay = 0 }) {
    if (!this.enabled) return;
    const context = this.ensureContext();
    if (!context) return;
    const start = context.currentTime + delay;
    const oscillator = context.createOscillator();
    const envelope = context.createGain();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, start);
    if (endFrequency) {
      oscillator.frequency.exponentialRampToValueAtTime(Math.max(30, endFrequency), start + duration);
    }
    envelope.gain.setValueAtTime(0.0001, start);
    envelope.gain.exponentialRampToValueAtTime(gain, start + 0.012);
    envelope.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    oscillator.connect(envelope).connect(context.destination);
    oscillator.start(start);
    oscillator.stop(start + duration + 0.05);
  }

  noise({ duration = 0.16, gain = 0.1, delay = 0, filterFrequency = 900 }) {
    if (!this.enabled) return;
    const context = this.ensureContext();
    if (!context) return;
    const start = context.currentTime + delay;
    const frames = Math.max(1, Math.floor(context.sampleRate * duration));
    const buffer = context.createBuffer(1, frames, context.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < frames; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / frames);
    const source = context.createBufferSource();
    source.buffer = buffer;
    const filter = context.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = filterFrequency;
    const envelope = context.createGain();
    envelope.gain.setValueAtTime(gain, start);
    envelope.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    source.connect(filter).connect(envelope).connect(context.destination);
    source.start(start);
  }

  click() {
    this.tone({ frequency: 720, endFrequency: 520, duration: 0.06, type: 'triangle', gain: 0.07 });
  }

  keypadBeep(digit) {
    const base = 620 + Number(digit || 0) * 36;
    this.tone({ frequency: base, duration: 0.09, type: 'square', gain: 0.045 });
  }

  dialTick() {
    this.noise({ duration: 0.035, gain: 0.05, filterFrequency: 2400 });
  }

  dialSet() {
    this.tone({ frequency: 210, endFrequency: 140, duration: 0.14, type: 'triangle', gain: 0.14 });
    this.noise({ duration: 0.07, gain: 0.08, filterFrequency: 700 });
  }

  errorBuzz() {
    this.tone({ frequency: 150, duration: 0.22, type: 'sawtooth', gain: 0.07 });
    this.tone({ frequency: 138, duration: 0.22, type: 'sawtooth', gain: 0.06, delay: 0.02 });
  }

  unlockClunk() {
    this.noise({ duration: 0.12, gain: 0.16, filterFrequency: 420 });
    this.tone({ frequency: 128, endFrequency: 82, duration: 0.24, type: 'triangle', gain: 0.16 });
    this.tone({ frequency: 880, duration: 0.16, type: 'sine', gain: 0.06, delay: 0.1 });
    this.tone({ frequency: 1174, duration: 0.22, type: 'sine', gain: 0.055, delay: 0.19 });
  }

  pickup() {
    this.tone({ frequency: 660, duration: 0.09, type: 'triangle', gain: 0.08 });
    this.tone({ frequency: 990, duration: 0.13, type: 'triangle', gain: 0.08, delay: 0.07 });
  }

  chainRattle() {
    for (let i = 0; i < 7; i += 1) {
      this.noise({ duration: 0.06, gain: 0.09, delay: i * 0.085, filterFrequency: 1500 + i * 160 });
    }
    this.tone({ frequency: 96, endFrequency: 64, duration: 0.4, type: 'triangle', gain: 0.12, delay: 0.5 });
  }

  rustySqueak() {
    this.tone({ frequency: 1180, endFrequency: 760, duration: 0.28, type: 'sawtooth', gain: 0.035 });
    this.tone({ frequency: 940, endFrequency: 620, duration: 0.24, type: 'sawtooth', gain: 0.028, delay: 0.08 });
  }

  doorCreak() {
    this.tone({ frequency: 180, endFrequency: 320, duration: 0.85, type: 'sawtooth', gain: 0.035 });
    this.noise({ duration: 0.7, gain: 0.035, filterFrequency: 500 });
    this.tone({ frequency: 784, duration: 0.3, type: 'sine', gain: 0.06, delay: 0.55 });
    this.tone({ frequency: 1046, duration: 0.42, type: 'sine', gain: 0.06, delay: 0.72 });
  }

  catMeow() {
    this.tone({ frequency: 620, endFrequency: 880, duration: 0.18, type: 'sine', gain: 0.07 });
    this.tone({ frequency: 880, endFrequency: 540, duration: 0.26, type: 'sine', gain: 0.07, delay: 0.16 });
  }
}
