class SoundEngine {
  constructor() {
    this.ctx = null;
    this.profile = 'thock';
  }

  ensureContext() {
    if (!this.ctx && typeof window !== 'undefined') {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  setProfile(profile) {
    this.profile = profile;
  }

  playKey({ isCorrect = true, isSpace = false } = {}) {
    if (this.profile === 'off') return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const jitter = (Math.random() - 0.5) * 0.08;

    if (!isCorrect) {
      this.playError(ctx, now);
      return;
    }

    if (this.profile === 'typewriter') {
      this.playTypewriterClick(ctx, now, isSpace, jitter);
    } else {
      this.playThock(ctx, now, isSpace, jitter);
    }
  }

  playThock(ctx, now, isSpace, jitter) {
    // Low warm body
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    const baseFreq = isSpace ? 135 : 185 + jitter * 120;
    osc.frequency.setValueAtTime(baseFreq * 1.4, now);
    osc.frequency.exponentialRampToValueAtTime(Math.max(48, baseFreq * 0.36), now + 0.055);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(isSpace ? 0.22 : 0.17, now + 0.003);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.075);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.085);

    // Filtered tactile click burst
    this.playNoiseBurst(ctx, now, {
      duration: isSpace ? 0.03 : 0.022,
      filterType: 'bandpass',
      frequency: isSpace ? 950 : 1900 + jitter * 800,
      q: 1.8,
      gainPeak: isSpace ? 0.08 : 0.09
    });
  }

  playTypewriterClick(ctx, now, isSpace, jitter) {
    // Sharp metallic snap
    this.playNoiseBurst(ctx, now, {
      duration: 0.032,
      filterType: 'highpass',
      frequency: isSpace ? 1400 : 2800 + jitter * 900,
      q: 1.2,
      gainPeak: 0.16
    });

    // Subtle mechanical clack ping
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(isSpace ? 260 : 520 + jitter * 220, now);
    osc.frequency.exponentialRampToValueAtTime(110, now + 0.028);

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1400, now);

    gain.gain.setValueAtTime(0.06, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.035);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.04);
  }

  playError(ctx, now) {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(150, now);
    osc.frequency.exponentialRampToValueAtTime(92, now + 0.09);

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(420, now);

    gain.gain.setValueAtTime(0.085, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.095);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.1);
  }

  playBatchComplete() {
    if (this.profile === 'off') return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    const freq = this.profile === 'typewriter' ? 1480 : 660;
    osc.frequency.setValueAtTime(freq, now);
    osc.frequency.exponentialRampToValueAtTime(freq * 1.18, now + 0.09);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(this.profile === 'typewriter' ? 0.055 : 0.04, now + 0.005);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.22);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.24);
  }

  playNoiseBurst(ctx, now, { duration, filterType, frequency, q, gainPeak }) {
    const sampleCount = Math.max(1, Math.floor(ctx.sampleRate * duration));
    const buffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < sampleCount; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (sampleCount * 0.35));
    }

    const src = ctx.createBufferSource();
    src.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = filterType;
    filter.frequency.setValueAtTime(frequency, now);
    filter.Q.setValueAtTime(q, now);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(gainPeak, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    src.start(now);
    src.stop(now + duration + 0.01);
  }
}

export const soundEngine = new SoundEngine();
