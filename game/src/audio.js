// Moonpetal Hollow — audio.js
// Every sound is synthesised with WebAudio: no audio files, nothing over the network.

export class GardenAudio {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.master = null;
    this.padNodes = null;
  }

  ensure() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.gain.value = 0.5;
      this.master.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') this.ctx.resume();
  }

  toggleMute() {
    this.muted = !this.muted;
    if (this.master) this.master.gain.value = this.muted ? 0 : 0.5;
    return this.muted;
  }

  tone(freq, dur, type, vol, when = 0, slideTo = null) {
    if (!this.ctx || this.muted) return;
    const t0 = this.ctx.currentTime + when;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    gain.gain.setValueAtTime(0, t0);
    gain.gain.linearRampToValueAtTime(vol, t0 + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gain);
    gain.connect(this.master);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  }

  noise(dur, vol, filterFreq, when = 0) {
    if (!this.ctx || this.muted) return;
    const t0 = this.ctx.currentTime + when;
    const len = Math.max(1, Math.floor(this.ctx.sampleRate * dur));
    const buffer = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = this.ctx.createBufferSource();
    src.buffer = buffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = filterFreq;
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(vol, t0);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.master);
    src.start(t0);
  }

  plant() { this.tone(320, 0.12, 'sine', 0.25, 0, 520); this.noise(0.08, 0.08, 900); }
  till() { this.noise(0.14, 0.22, 500); this.tone(140, 0.1, 'triangle', 0.18, 0, 90); }
  water() { this.noise(0.35, 0.16, 2400); this.tone(660, 0.2, 'sine', 0.06, 0.05, 440); }
  harvest() { this.tone(523, 0.12, 'triangle', 0.22); this.tone(784, 0.16, 'triangle', 0.22, 0.07); this.tone(1047, 0.2, 'sine', 0.18, 0.14); }
  coin() { this.tone(988, 0.09, 'square', 0.1); this.tone(1319, 0.14, 'square', 0.1, 0.06); }
  error() { this.tone(180, 0.16, 'sawtooth', 0.12, 0, 120); }
  bee() { this.tone(220, 0.3, 'sawtooth', 0.05, 0, 260); }
  pest() { this.tone(300, 0.2, 'square', 0.08, 0, 180); }
  dawn() { [523, 659, 784, 1047].forEach((f, i) => this.tone(f, 0.5, 'sine', 0.14, i * 0.12)); }
  night() { [392, 330, 262].forEach((f, i) => this.tone(f, 0.6, 'sine', 0.12, i * 0.16)); }
  click() { this.tone(700, 0.05, 'sine', 0.12); }

  // A soft two-chord pad that drifts under the game; started on first interaction.
  startPad() {
    if (!this.ctx || this.padNodes || this.muted) return;
    const notes = [261.63, 329.63, 392.0, 493.88];
    const gain = this.ctx.createGain();
    gain.gain.value = 0.035;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 900;
    filter.connect(gain);
    gain.connect(this.master);
    const oscs = notes.map((f) => {
      const o = this.ctx.createOscillator();
      o.type = 'sine';
      o.frequency.value = f;
      o.connect(filter);
      o.start();
      return o;
    });
    this.padNodes = { oscs, gain, filter };
  }

  stopPad() {
    if (!this.padNodes) return;
    this.padNodes.oscs.forEach((o) => { try { o.stop(); } catch { /* already stopped */ } });
    this.padNodes = null;
  }
}
