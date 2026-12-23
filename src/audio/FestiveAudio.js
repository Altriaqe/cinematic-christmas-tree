/**
 * Pure Web Audio API stereo music-box & airy holiday pad synthesizer.
 * Zero external audio files needed.
 */
export class FestiveAudio {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.timer = null;
    this.enabled = false;
    this.step = 0;

    // Gentle F-major festive music-box arpeggio pattern (frequencies in Hz)
    this.notes = [
      523.25, 659.25, 698.46, 880.0, 1046.5, 880.0, 698.46, 659.25, // Fmaj7 sparkle
      587.33, 698.46, 880.0, 1174.66, 1046.5, 880.0, 698.46, 587.33, // Dm7
      466.16, 587.33, 698.46, 932.33, 1046.5, 932.33, 698.46, 587.33, // Bbmaj7
      523.25, 659.25, 783.99, 1046.5, 987.77, 783.99, 659.25, 523.25  // C9
    ];
    this.bass = [174.61, 146.83, 116.54, 130.81];
  }

  ensureContext() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.gain.value = 0.0;
      this.master.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  playBell(freq, duration = 1.6, gainLevel = 0.14, panValue = 0) {
    if (!this.ctx || !this.master) return;
    const now = this.ctx.currentTime;

    const osc1 = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    const pan = this.ctx.createStereoPanner ? this.ctx.createStereoPanner() : null;

    osc1.type = 'sine';
    osc2.type = 'triangle';
    osc1.frequency.setValueAtTime(freq, now);
    osc2.frequency.setValueAtTime(freq * 2.0, now);

    const g2 = this.ctx.createGain();
    g2.gain.value = 0.22;

    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(gainLevel, now + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc1.connect(g);
    osc2.connect(g2);
    g2.connect(g);

    if (pan) {
      pan.pan.value = panValue;
      g.connect(pan);
      pan.connect(this.master);
    } else {
      g.connect(this.master);
    }

    osc1.start(now);
    osc2.start(now);
    osc1.stop(now + duration + 0.05);
    osc2.stop(now + duration + 0.05);
  }

  playPad(freq, duration = 3.2) {
    if (!this.ctx || !this.master) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const g = this.ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(freq, now);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(420, now);

    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(0.055, now + 0.8);
    g.gain.linearRampToValueAtTime(0.0001, now + duration);

    osc.connect(filter);
    filter.connect(g);
    g.connect(this.master);

    osc.start(now);
    osc.stop(now + duration + 0.1);
  }

  start() {
    this.ensureContext();
    if (this.enabled) return;
    this.enabled = true;
    const now = this.ctx.currentTime;
    this.master.gain.cancelScheduledValues(now);
    this.master.gain.linearRampToValueAtTime(0.75, now + 0.5);

    const tick = () => {
      if (!this.enabled) return;
      const idx = this.step % this.notes.length;
      const pan = Math.sin(idx * 0.7) * 0.45;
      this.playBell(this.notes[idx], 1.75, 0.13, pan);
      if (idx % 8 === 0) {
        const chordIdx = Math.floor(idx / 8) % this.bass.length;
        this.playPad(this.bass[chordIdx], 3.4);
        this.playBell(this.bass[chordIdx] * 2, 2.2, 0.08, -pan * 0.5);
      }
      this.step += 1;
    };

    tick();
    this.timer = window.setInterval(tick, 380);
  }

  stop() {
    this.enabled = false;
    if (this.timer) {
      window.clearInterval(this.timer);
      this.timer = null;
    }
    if (this.ctx && this.master) {
      const now = this.ctx.currentTime;
      this.master.gain.cancelScheduledValues(now);
      this.master.gain.linearRampToValueAtTime(0.0, now + 0.25);
    }
  }

  toggle() {
    if (this.enabled) {
      this.stop();
    } else {
      this.start();
    }
    return this.enabled;
  }

  dispose() {
    this.stop();
    if (this.ctx) {
      this.ctx.close();
      this.ctx = null;
    }
  }
}
