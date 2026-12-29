export class AudioManager {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.ambienceGain = null;
    this.ambienceStarted = false;
    this.isMuted = false;
    this.lastPlayed = new Map();
  }

  unlock() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.isMuted ? 0 : 0.6;
      this.masterGain.connect(this.ctx.destination);
    }

    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }

    if (!this.ambienceStarted) {
      this.#startAmbience();
    }
  }

  toggleMute() {
    this.isMuted = !this.isMuted;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(
        this.isMuted ? 0 : 0.6,
        this.ctx.currentTime,
        0.03
      );
    }
    return this.isMuted;
  }

  #canPlay(key, minIntervalMs) {
    if (!this.ctx || this.isMuted || this.ctx.state !== 'running') {
      return false;
    }
    const now = performance.now();
    const prev = this.lastPlayed.get(key) || 0;
    if (now - prev < minIntervalMs) {
      return false;
    }
    this.lastPlayed.set(key, now);
    return true;
  }

  #startAmbience() {
    if (!this.ctx || !this.masterGain) return;
    this.ambienceStarted = true;

    // Subtle geothermal low rumble
    const osc = this.ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.value = 52;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 110;

    this.ambienceGain = this.ctx.createGain();
    this.ambienceGain.gain.value = 0.08;

    osc.connect(filter);
    filter.connect(this.ambienceGain);
    this.ambienceGain.connect(this.masterGain);
    osc.start();
  }

  #playTone({ freq, endFreq = freq, duration = 0.15, type = 'sine', gain = 0.15 }) {
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== freq) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
    }

    g.gain.setValueAtTime(gain, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(g);
    g.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + duration);
  }

  #playNoise({ duration = 0.3, filterFreq = 800, gain = 0.18 }) {
    const sampleRate = this.ctx.sampleRate;
    const length = Math.floor(sampleRate * duration);
    const buffer = this.ctx.createBuffer(1, length, sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const src = this.ctx.createBufferSource();
    src.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = filterFreq;
    filter.Q.value = 0.9;

    const g = this.ctx.createGain();
    const now = this.ctx.currentTime;
    g.gain.setValueAtTime(gain, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + duration);

    src.connect(filter);
    filter.connect(g);
    g.connect(this.masterGain);
    src.start(now);
  }

  playReflectorMove() {
    if (!this.#canPlay('reflector', 140)) return;
    this.#playTone({ freq: 240, endFreq: 290, duration: 0.05, type: 'triangle', gain: 0.06 });
  }

  playSteamVent() {
    if (!this.#canPlay('vent', 250)) return;
    this.#playNoise({ duration: 0.45, filterFreq: 1200, gain: 0.22 });
  }

  playReceiverCharge() {
    if (!this.#canPlay('charge', 320)) return;
    this.#playTone({ freq: 520, endFreq: 660, duration: 0.14, type: 'sine', gain: 0.08 });
  }

  playGeyserEruption() {
    if (!this.#canPlay('eruption', 1000)) return;
    this.#playNoise({ duration: 0.75, filterFreq: 420, gain: 0.28 });
    this.#playTone({ freq: 95, endFreq: 45, duration: 0.6, type: 'sawtooth', gain: 0.14 });
  }

  playPressureWarning() {
    if (!this.#canPlay('warning', 1400)) return;
    this.#playTone({ freq: 680, endFreq: 620, duration: 0.12, type: 'square', gain: 0.07 });
  }

  playVictory() {
    if (!this.#canPlay('victory', 800)) return;
    this.#playTone({ freq: 440, endFreq: 660, duration: 0.28, type: 'triangle', gain: 0.16 });
    setTimeout(() => {
      if (this.ctx && !this.isMuted) {
        this.#playTone({ freq: 660, endFreq: 880, duration: 0.35, type: 'triangle', gain: 0.16 });
      }
    }, 150);
  }

  playFailure() {
    if (!this.#canPlay('failure', 800)) return;
    this.#playTone({ freq: 220, endFreq: 75, duration: 0.55, type: 'sawtooth', gain: 0.18 });
  }
}
