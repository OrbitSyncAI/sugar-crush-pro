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
    // Energetic action-game electronic synth beat (original, copyright-free)
    const arp = [
      220.00, 261.63, 329.63, 440.00, 392.00, 329.63, 293.66, 329.63,
      220.00, 261.63, 329.63, 523.25, 493.88, 392.00, 329.63, 261.63
    ];
    const bass = [55.00, 55.00, 65.41, 65.41, 73.42, 73.42, 82.41, 65.41];
    this.bgmTimer = setInterval(() => {
      if (!this.enabled || !this.ctx || this.ctx.state !== 'running') return;
      const step = this.bgmStep % 16;
      const n = arp[step];
      const b = bass[Math.floor(step / 2) % bass.length];
      // Punchy synth lead
      this.playTone(n, 0.14, 'sawtooth', 0.018, n * 0.995);
      // Driving sub bass on every beat
      if (step % 2 === 0) {
        this.playTone(b, 0.22, 'triangle', 0.055, b * 0.85);
      }
      // Electronic kick pulse on quarter beats
      if (step % 4 === 0) {
        this.playTone(120, 0.09, 'sine', 0.075, 42);
      }
      // Crisp hi-hat tick on off-beats
      if (step % 2 === 1) {
        this.playTone(4200, 0.025, 'square', 0.006, 2600);
      }
      this.bgmStep++;
    }, 185);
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
