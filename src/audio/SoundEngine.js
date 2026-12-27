/**
 * Synthesized Cozy Pastel Audio Engine + Optional Upbeat BGM + English Voice Coach.
 * Built specifically for iPadOS Safari audio unlock inside a single user tap.
 */
export class SoundEngine {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.bgmGain = null;
    this.sfxMuted = false;
    this.bgmEnabled = true;
    this.voiceEnabled = true;

    this.bgmTimer = null;
    this.bgmStep = 0;
    this.lastSpokenMs = 0;
    this.enVoice = null;
    this.walkTempo = false;
  }

  unlock() {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (AudioCtx) {
      if (!this.ctx) {
        this.ctx = new AudioCtx();
        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.value = this.sfxMuted ? 0 : 0.72;
        this.masterGain.connect(this.ctx.destination);

        this.bgmGain = this.ctx.createGain();
        this.bgmGain.gain.value = this.bgmEnabled && !this.sfxMuted ? 0.16 : 0;
        this.bgmGain.connect(this.masterGain);
      }
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      try {
        const buffer = this.ctx.createBuffer(1, 1, 22050);
        const src = this.ctx.createBufferSource();
        src.buffer = buffer;
        src.connect(this.ctx.destination);
        src.start(0);
      } catch (_) {}
    }

    if ('speechSynthesis' in window) {
      try {
        this._resolveEnglishVoice();
        window.speechSynthesis.onvoiceschanged = () => this._resolveEnglishVoice();
        const prime = new SpeechSynthesisUtterance('');
        prime.volume = 0;
        window.speechSynthesis.speak(prime);
      } catch (_) {}
    }
  }

  _resolveEnglishVoice() {
    if (!('speechSynthesis' in window)) return;
    const voices = window.speechSynthesis.getVoices() || [];
    this.enVoice =
      voices.find((v) => v.lang?.toLowerCase() === 'en-us' && /samantha|ava|allison|google/i.test(v.name)) ||
      voices.find((v) => v.lang?.toLowerCase().startsWith('en-us')) ||
      voices.find((v) => v.lang?.toLowerCase().startsWith('en')) ||
      null;
  }

  setMuted(muted) {
    this.sfxMuted = Boolean(muted);
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(this.sfxMuted ? 0 : 0.72, this.ctx.currentTime, 0.04);
    }
    if (this.sfxMuted && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  }

  setBgmEnabled(enabled) {
    this.bgmEnabled = Boolean(enabled);
    if (this.bgmGain && this.ctx) {
      this.bgmGain.gain.setTargetAtTime(
        this.bgmEnabled && !this.sfxMuted ? 0.16 : 0,
        this.ctx.currentTime,
        0.08
      );
    }
  }

  setVoiceEnabled(enabled) {
    this.voiceEnabled = Boolean(enabled);
    if (!this.voiceEnabled && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  }

  setWalkTempo(isWalk) {
    const next = Boolean(isWalk);
    if (this.walkTempo === next) return;
    this.walkTempo = next;
    if (this.bgmTimer) {
      this.stopBgm();
      this.startBgm();
    }
  }

  startBgm() {
    if (this.bgmTimer || !this.ctx) return;
    const melody = [
      523.25, 659.25, 783.99, 659.25, 880.0, 783.99, 659.25, 587.33,
      523.25, 659.25, 783.99, 1046.5, 987.77, 880.0, 783.99, 659.25,
      698.46, 880.0, 1046.5, 880.0, 783.99, 659.25, 587.33, 659.25,
      587.33, 698.46, 880.0, 783.99, 659.25, 587.33, 523.25, 0,
    ];
    const bass = [
      261.63, 0, 196.0, 0, 220.0, 0, 196.0, 0,
      261.63, 0, 220.0, 0, 196.0, 0, 174.61, 0,
      174.61, 0, 220.0, 0, 196.0, 0, 246.94, 0,
      196.0, 0, 174.61, 0, 196.0, 0, 261.63, 0,
    ];

    const stepMs = this.walkTempo ? 305 : 242;
    this.bgmTimer = setInterval(() => {
      if (!this.ctx || this.ctx.state !== 'running' || this.sfxMuted || !this.bgmEnabled) return;
      const t = this.ctx.currentTime + 0.02;
      const idx = this.bgmStep % melody.length;
      const mFreq = melody[idx];
      const bFreq = bass[idx];

      if (mFreq > 0) this._tone(mFreq, t, this.walkTempo ? 0.25 : 0.19, 'triangle', 0.22, this.bgmGain);
      if (bFreq > 0) this._tone(bFreq, t, 0.28, 'sine', 0.3, this.bgmGain);
      this.bgmStep += 1;
    }, stepMs);
  }

  stopBgm() {
    if (this.bgmTimer) {
      clearInterval(this.bgmTimer);
      this.bgmTimer = null;
    }
  }

  play(name) {
    if (!this.ctx || this.sfxMuted) return;
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    const t = this.ctx.currentTime;

    switch (name) {
      case 'strawberry':
        this._tone(880, t, 0.09, 'sine', 0.26);
        this._tone(1318.5, t + 0.055, 0.14, 'triangle', 0.24);
        break;
      case 'pop':
        this._slide(460, 1180, t, 0.085, 'sine', 0.28);
        this._tone(1567.98, t + 0.06, 0.14, 'triangle', 0.2);
        break;
      case 'stretch':
        [523.25, 659.25, 783.99, 987.77, 1174.66, 1567.98].forEach((f, i) => {
          this._tone(f, t + i * 0.065, 0.36, 'sine', 0.2);
        });
        break;
      case 'sparkle':
        [784, 987.77, 1174.66, 1567.98].forEach((f, i) => {
          this._tone(f, t + i * 0.045, 0.16, 'sine', 0.2);
        });
        break;
      case 'jump':
        this._slide(360, 740, t, 0.17, 'sine', 0.25);
        this._tone(987.77, t + 0.08, 0.09, 'triangle', 0.12);
        break;
      case 'squat':
        this._slide(480, 240, t, 0.16, 'triangle', 0.22);
        break;
      case 'lane':
        this._tone(587.33, t, 0.06, 'sine', 0.14);
        break;
      case 'countdown':
        this._tone(659.25, t, 0.18, 'triangle', 0.28);
        break;
      case 'go':
        [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
          this._tone(f, t + i * 0.04, 0.34, 'triangle', 0.24);
        });
        break;
      case 'boost':
        [523.25, 659.25, 783.99, 987.77, 1174.66, 1567.98].forEach((f, i) => {
          this._tone(f, t + i * 0.05, 0.26, 'sine', 0.22);
        });
        break;
      case 'bonk':
        this._slide(240, 130, t, 0.18, 'triangle', 0.26);
        break;
      case 'finish':
        [523.25, 659.25, 783.99, 1046.5, 1318.51].forEach((f, i) => {
          this._tone(f, t + i * 0.08, 0.4, 'triangle', 0.26);
        });
        break;
      case 'click':
        this._tone(740, t, 0.055, 'sine', 0.16);
        break;
      default:
        break;
    }
  }

  speak(text, force = false) {
    if (!this.voiceEnabled || this.sfxMuted || !('speechSynthesis' in window)) return;
    const now = performance.now();
    if (!force && now - this.lastSpokenMs < 2600) return;
    this.lastSpokenMs = now;

    try {
      window.speechSynthesis.cancel();
      const utt = new SpeechSynthesisUtterance(text);
      utt.lang = 'en-US';
      if (this.enVoice) utt.voice = this.enVoice;
      utt.rate = 1.05;
      utt.pitch = 1.12;
      utt.volume = 0.9;
      window.speechSynthesis.speak(utt);
    } catch (_) {}
  }

  _tone(freq, startTime, duration, type = 'sine', peakGain = 0.2, dest = this.masterGain) {
    if (!this.ctx || !dest) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, startTime);

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(peakGain, startTime + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    osc.connect(gain);
    gain.connect(dest);
    osc.start(startTime);
    osc.stop(startTime + duration + 0.02);
  }

  _slide(startFreq, endFreq, startTime, duration, type = 'sine', peakGain = 0.2) {
    if (!this.ctx || !this.masterGain) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(startFreq, startTime);
    osc.frequency.exponentialRampToValueAtTime(endFreq, startTime + duration);

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(peakGain, startTime + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(startTime);
    osc.stop(startTime + duration + 0.02);
  }
}
