// Web Audio API synthesizer for juicy Candy Crush style sound effects
class SoundEngine {
  constructor() {
    this.ctx = null;
    this.enabled = true;
    this.bgmTimer = null;
    this.bgmStep = 0;
  }

  ensureContext() {
    if (!this.enabled) return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    this.startBgm();
    return this.ctx;
  }

  setEnabled(val) {
    this.enabled = Boolean(val);
    if (!this.enabled) this.stopBgm();
    else this.startBgm();
  }

  startBgm() {
    if (this.bgmTimer || !this.enabled || !this.ctx) return;
    // Soft, eco-friendly pentatonic ambient marimba + warm pad (copyright-free)
    const melody = [
      392.00, 440.00, 523.25, 659.25, 587.33, 523.25, 440.00, 392.00,
      329.63, 392.00, 440.00, 523.25, 659.25, 587.33, 523.25, 440.00
    ];
    const bass = [
      130.81, 130.81, 146.83, 146.83, 164.81, 164.81, 196.00, 196.00,
      130.81, 130.81, 110.00, 110.00, 174.61, 174.61, 196.00, 196.00
    ];
    this.bgmTimer = setInterval(() => {
      if (!this.enabled || !this.ctx || this.ctx.state !== 'running') return;
      const idx = this.bgmStep % melody.length;
      const n = melody[idx];
      const b = bass[idx];
      // Warm gentle sine pluck
      this.playTone(n, 0.36, 'sine', 0.024, n * 1.003);
      // Soft harmonic shimmer on beats
      if (idx % 4 === 0) {
        this.playTone(n * 1.5, 0.48, 'sine', 0.011);
      }
      if (idx % 2 === 0) {
        this.playTone(b, 0.52, 'sine', 0.022);
      }
      this.bgmStep++;
    }, 440);
  }

  stopBgm() {
    if (this.bgmTimer) {
      clearInterval(this.bgmTimer);
      this.bgmTimer = null;
    }
  }

  playTone(freq, duration = 0.12, type = 'sine', volume = 0.15, slideTo = null, delay = 0) {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, slideTo), now + duration);
    }
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  click() {
    this.playTone(580, 0.07, 'triangle', 0.12, 820);
  }

  swap() {
    this.playTone(360, 0.08, 'sine', 0.12, 540);
  }

  invalid() {
    this.playTone(220, 0.11, 'sawtooth', 0.08, 150);
    this.playTone(170, 0.14, 'sawtooth', 0.07, 120, 0.07);
  }

  match(combo = 1) {
    const scale = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66, 1318.5];
    const idx = Math.min(scale.length - 1, Math.max(0, combo - 1));
    const base = scale[idx];
    this.playTone(base, 0.14, 'triangle', 0.16, base * 1.18);
    this.playTone(base * 1.5, 0.18, 'sine', 0.09, base * 1.75, 0.03);
  }

  specialCreate() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, i) => {
      this.playTone(n, 0.16, 'triangle', 0.14, n * 1.05, i * 0.045);
    });
  }

  stripedBlast() {
    this.playTone(900, 0.22, 'sawtooth', 0.09, 220);
    this.playTone(1200, 0.18, 'sine', 0.11, 440, 0.02);
  }

  wrappedBlast() {
    this.playTone(160, 0.3, 'sawtooth', 0.16, 48);
    this.playTone(320, 0.2, 'triangle', 0.14, 90, 0.03);
  }

  colorBomb() {
    const freqs = [440, 554, 659, 880, 1108, 1318];
    freqs.forEach((f, i) => {
      this.playTone(f, 0.25, 'sine', 0.11, f * 1.4, i * 0.035);
    });
  }

  booster() {
    this.playTone(620, 0.14, 'triangle', 0.16, 980);
    this.playTone(980, 0.18, 'sine', 0.12, 1320, 0.06);
  }

  win() {
    const melody = [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5, 1318.5];
    melody.forEach((n, i) => {
      this.playTone(n, 0.24, 'triangle', 0.15, n, i * 0.09);
    });
  }

  lose() {
    const melody = [392, 349.23, 311.13, 261.63];
    melody.forEach((n, i) => {
      this.playTone(n, 0.26, 'sine', 0.14, n * 0.96, i * 0.14);
    });
  }
}

export const sound = new SoundEngine();
